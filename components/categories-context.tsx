"use client";

import { createContext, useContext } from "react";
import type { Category } from "@/lib/catalog";

const CategoriesContext = createContext<{
  categories: Category[];
  error?: string;
}>({ categories: [] });

export function CategoriesProvider({
  categories,
  error,
  children,
}: {
  categories: Category[];
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <CategoriesContext.Provider value={{ categories, error }}>
      {children}
    </CategoriesContext.Provider>
  );
}

export function useCategories() {
  return useContext(CategoriesContext);
}
