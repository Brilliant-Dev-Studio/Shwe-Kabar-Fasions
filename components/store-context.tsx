"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { CategoryId, Product } from "@/lib/catalog";

export type CartLine = { product: Product; size: string; qty: number };

export type Browse =
  | { kind: "category"; categoryId: CategoryId; subcategoryId?: string }
  | { kind: "search"; query: string }
  | { kind: "collection"; collection: "all" | "sale" | "best" | "saved" };

type Store = {
  cart: CartLine[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (product: Product, size: string) => void;
  changeQty: (index: number, delta: number) => void;
  wishlist: string[];
  toggleWish: (id: string) => void;
  browse: Browse | null;
  setBrowse: (browse: Browse | null, keepScroll?: boolean) => void;
};

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [browse, setBrowseState] = useState<Browse | null>(null);

  const addToCart = (product: Product, size: string) =>
    setCart((lines) => {
      const index = lines.findIndex((l) => l.product.id === product.id && l.size === size);
      if (index === -1) return [...lines, { product, size, qty: 1 }];
      return lines.map((l, i) => (i === index ? { ...l, qty: l.qty + 1 } : l));
    });

  const changeQty = (index: number, delta: number) =>
    setCart((lines) =>
      lines.map((l, i) => (i === index ? { ...l, qty: l.qty + delta } : l)).filter((l) => l.qty > 0),
    );

  const toggleWish = (id: string) =>
    setWishlist((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));

  const setBrowse = (next: Browse | null, keepScroll = false) => {
    setBrowseState(next);
    if (!keepScroll) window.scrollTo({ top: 0, behavior: "instant" });
  };

  return (
    <StoreContext.Provider
      value={{ cart, cartOpen, setCartOpen, addToCart, changeQty, wishlist, toggleWish, browse, setBrowse }}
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
