import { Suspense } from "react";
import { HomeContent } from "@/components/home-sections";
import { JsonLd } from "@/components/json-ld";
import { HomeSkeleton } from "@/components/skeleton";
import { loadBrowseCategories } from "@/lib/categories-db";
import { pageMetadata, SITE_DESCRIPTION, SITE_NAME, SITE_NAME_MY, storeJsonLd } from "@/lib/seo";
import { loadVisibleShopProducts } from "@/lib/storefront-load";

export const metadata = pageMetadata({
  title: `${SITE_NAME} | ${SITE_NAME_MY}`,
  description: SITE_DESCRIPTION,
  path: "/",
  absoluteTitle: true,
});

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
    <>
      <JsonLd data={storeJsonLd()} />
      <Suspense fallback={<HomeSkeleton />}>
        <HomeWithCategories />
      </Suspense>
    </>
  );
}
