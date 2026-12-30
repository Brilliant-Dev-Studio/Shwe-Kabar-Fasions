"use client";

import { useSearchParams } from "next/navigation";
import { ListingPage } from "@/components/listing-page";
import { searchProducts } from "@/lib/catalog";

export function SearchResults() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q")?.trim() ?? "";
  const shown = searchProducts(query);
  return (
    <ListingPage
      title={query ? `Results for "${query}"` : "Search"}
      products={shown}
      empty={query ? "No products matched that search." : "Type a product or category name in the search box."}
    />
  );
}
