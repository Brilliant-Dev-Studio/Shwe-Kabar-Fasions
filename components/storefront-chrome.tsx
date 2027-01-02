"use client";

import { usePathname } from "next/navigation";
import { CartDrawer } from "@/components/cart-drawer";
import { CatalogProvider } from "@/components/catalog-context";
import { CategoriesProvider } from "@/components/categories-context";
import { CustomerProvider } from "@/components/customer-context";
import { Footer } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { StoreProvider } from "@/components/store-context";
import type { Category, Product } from "@/lib/catalog";

export function StorefrontChrome({
  children,
  categories,
  categoryError,
  products,
  catalogError,
}: {
  children: React.ReactNode;
  categories: Category[];
  categoryError?: string;
  products: Product[];
  catalogError?: string;
}) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  return (
    <CustomerProvider>
    <StoreProvider>
      <CategoriesProvider categories={categories} error={categoryError}>
        <CatalogProvider products={products} error={catalogError}>
          {!isAdmin && <SiteHeader categories={categories} categoryError={categoryError} />}
          {children}
          {!isAdmin && <Footer />}
          {!isAdmin && <CartDrawer />}
        </CatalogProvider>
      </CategoriesProvider>
    </StoreProvider>
    </CustomerProvider>
  );
}
