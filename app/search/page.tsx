import { Suspense } from "react";
import { SearchResults } from "@/components/search-results";

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <main className="wrap py-14">
          <p>Searching…</p>
        </main>
      }
    >
      <SearchResults />
    </Suspense>
  );
}
