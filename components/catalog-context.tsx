"use client";

import { createContext, useContext } from "react";
import type { Product } from "@/lib/catalog";

const CatalogContext = createContext<{
  products: Product[];
  error?: string;
}>({ products: [] });

export function CatalogProvider({
  products,
  error,
  children,
}: {
  products: Product[];
  error?: string;
  children: React.ReactNode;
}) {
  return <CatalogContext.Provider value={{ products, error }}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  return useContext(CatalogContext);
}
