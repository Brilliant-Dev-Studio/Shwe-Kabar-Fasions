"use client";

import {
  createContext,
  useContext,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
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

function writeWishlist(next: string[]) {
  wishlistIds = next;
  wishlistLoaded = true;
  window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
  emitWishlist();
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const wishlist = useSyncExternalStore(
    subscribeWishlist,
    getWishlistSnapshot,
    getWishlistServerSnapshot,
  );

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
