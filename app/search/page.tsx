import { Suspense } from "react";
import { SearchResults } from "@/components/search-results";
import { ListingSkeleton } from "@/components/skeleton";

export default function SearchPage() {
  return (
    <Suspense
      fallback={<ListingSkeleton titleWidth="w-56" />}
    >
      <SearchResults />
    </Suspense>
  );
}
