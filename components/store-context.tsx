"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { useCustomer } from "@/components/customer-context";
import type { Product } from "@/lib/catalog";

export type CartLine = { product: Product; size: string; qty: number };

type Store = {
  cart: CartLine[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (product: Product, size: string, qty?: number) => void;
  changeQty: (index: number, delta: number) => void;
  removeFromCart: (index: number) => void;
  wishlist: string[];
  toggleWish: (id: string) => void;
  ready: boolean;
  cartReady: boolean;
};

const StoreContext = createContext<Store | null>(null);
const WISHLIST_KEY = "gw-wishlist";
const emptyWishlist: string[] = [];

let wishlistIds: string[] = emptyWishlist;
let wishlistLoaded = false;
const wishlistListeners = new Set<() => void>();

function readWishlist(): string[] {
  try {
    const raw = window.localStorage.getItem(WISHLIST_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

function emitWishlist() {
  for (const listener of wishlistListeners) listener();
}

function subscribeWishlist(listener: () => void) {
  wishlistListeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== WISHLIST_KEY) return;
    wishlistIds = readWishlist();
    wishlistLoaded = true;
    emitWishlist();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    wishlistListeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getWishlistSnapshot() {
  if (!wishlistLoaded) {
    wishlistIds = readWishlist();
    wishlistLoaded = true;
  }
  return wishlistIds;
}

function getWishlistServerSnapshot() {
  return emptyWishlist;
}

function subscribeReady() {
  return () => {};
}

function getReadySnapshot() {
  return true;
}

function getReadyServerSnapshot() {
  return false;
}

function writeWishlist(next: string[]) {
  wishlistIds = next;
  wishlistLoaded = true;
  window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
  emitWishlist();
}

function isCartLine(value: unknown): value is CartLine {
  if (!value || typeof value !== "object") return false;
  const line = value as CartLine;
  return Boolean(line.product?.id && line.size && typeof line.qty === "number" && line.qty > 0);
}

function mergeCart(current: CartLine[], saved: CartLine[]) {
  const next = [...saved];
  for (const line of current) {
    const index = next.findIndex((item) => item.product.id === line.product.id && item.size === line.size);
    if (index === -1) next.push(line);
    else next[index] = { ...next[index], qty: next[index].qty + line.qty };
  }
  return next;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const { customer, ready: customerReady } = useCustomer();
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const customerId = customer?.id ?? null;
  const hydratedFor = useRef<string | null>(null);
  const [hydratedCustomerId, setHydratedCustomerId] = useState<string | null>(null);
  const wishlist = useSyncExternalStore(
    subscribeWishlist,
    getWishlistSnapshot,
    getWishlistServerSnapshot,
  );
  const ready = useSyncExternalStore(subscribeReady, getReadySnapshot, getReadyServerSnapshot);
  const cartReady = customerReady && (!customerId || hydratedCustomerId === customerId);

  useEffect(() => {
    if (!customerReady) return;
    if (!customerId) {
      hydratedFor.current = null;
      return;
    }
    if (hydratedFor.current === customerId) return;
    let cancelled = false;
    fetch("/api/account/cart", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) return [];
        const body = (await response.json()) as { lines?: unknown };
        return Array.isArray(body.lines) ? body.lines.filter(isCartLine) : [];
      })
      .then((saved) => {
        if (cancelled) return;
        setCart((current) => mergeCart(current, saved));
        hydratedFor.current = customerId;
        setHydratedCustomerId(customerId);
      })
      .catch(() => {
        if (cancelled) return;
        hydratedFor.current = customerId;
        setHydratedCustomerId(customerId);
      });
    return () => {
      cancelled = true;
    };
  }, [customerId, customerReady]);

  useEffect(() => {
    if (!customerId || hydratedCustomerId !== customerId) return;
    const save = () => {
      void fetch("/api/account/cart", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines: cart }),
        keepalive: true,
      });
    };
    const timer = window.setTimeout(save, 150);
    const onHide = () => {
      if (document.visibilityState === "hidden") save();
    };
    window.addEventListener("pagehide", save);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pagehide", save);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [cart, hydratedCustomerId, customerId]);

  const addToCart = (product: Product, size: string, qty = 1) =>
    setCart((lines) => {
      const amount = Math.max(1, qty);
      const index = lines.findIndex(
        (line) => line.product.id === product.id && line.size === size,
      );
      if (index === -1) return [...lines, { product, size, qty: amount }];
      return lines.map((line, i) =>
        i === index ? { ...line, qty: line.qty + amount } : line,
      );
    });

  const changeQty = (index: number, delta: number) =>
    setCart((lines) =>
      lines
        .map((line, i) =>
          i === index ? { ...line, qty: line.qty + delta } : line,
        )
        .filter((line) => line.qty > 0),
    );

  const removeFromCart = (index: number) =>
    setCart((lines) => lines.filter((_, i) => i !== index));

  const toggleWish = (id: string) => {
    const current = getWishlistSnapshot();
    writeWishlist(
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  };

  return (
    <StoreContext.Provider
      value={{
        cart,
        cartOpen,
        setCartOpen,
        addToCart,
        changeQty,
        removeFromCart,
        wishlist,
        toggleWish,
        ready,
        cartReady,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore must be used inside StoreProvider");
  return store;
}
