"use client";

import { useSearchParams } from "next/navigation";
import { ListingPage } from "@/components/listing-page";
import { useCatalog } from "@/components/catalog-context";
import { useCategories } from "@/components/categories-context";
import { searchCatalog } from "@/lib/storefront-catalog";

export function SearchResults() {
  const searchParams = useSearchParams();
  const { products } = useCatalog();
  const { categories } = useCategories();
  const query = searchParams.get("q")?.trim() ?? "";
  const shown = searchCatalog(products, categories, query);
  return (
    <ListingPage
      title={query ? `Results for "${query}"` : "Search"}
      products={shown}
      empty={query ? "No products matched that search." : "Type a product or category name in the search box."}
    />
  );
}
