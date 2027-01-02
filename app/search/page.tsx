import { Suspense } from "react";
import { SearchResults } from "@/components/search-results";
import { ListingSkeleton } from "@/components/skeleton";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const raw = (await searchParams).q;
  const query = typeof raw === "string" ? raw.trim() : "";
  return pageMetadata({
    title: query ? `Search: ${query}` : "Search",
    description: query
      ? `Search results for ${query} at Golden World.`
      : "Search Golden World clothing and household textiles.",
    path: query ? `/search?q=${encodeURIComponent(query)}` : "/search",
    index: false,
  });
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={<ListingSkeleton titleWidth="w-56" />}
    >
      <SearchResults />
    </Suspense>
  );
}
