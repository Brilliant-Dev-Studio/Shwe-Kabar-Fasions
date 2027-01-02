import { Suspense } from "react";
import { HomeContent } from "@/components/home-sections";
import { HomeSkeleton } from "@/components/skeleton";
import { loadBrowseCategories } from "@/lib/categories-db";
import { loadVisibleShopProducts } from "@/lib/storefront-load";

async function HomeWithCategories() {
  const [loaded, catalog] = await Promise.all([
    loadBrowseCategories(),
    loadVisibleShopProducts(),
  ]);
  return (
    <HomeContent
      browseCategories={loaded.categories}
      categoryError={loaded.error}
      products={catalog.products}
    />
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={<HomeSkeleton />}
    >
      <HomeWithCategories />
    </Suspense>
  );
}
