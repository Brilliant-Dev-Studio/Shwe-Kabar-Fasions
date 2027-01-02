import { ListingPage } from "@/components/listing-page";
import { ListingSkeleton } from "@/components/skeleton";
import { pageMetadata } from "@/lib/seo";
import { loadVisibleShopProducts } from "@/lib/storefront-load";
import { Suspense } from "react";

export const metadata = pageMetadata({
  title: "Shop",
  description: "Browse all Golden World clothing and household textiles.",
  path: "/shop",
});

async function ShopCatalog() {
  const loaded = await loadVisibleShopProducts();
  return (
    <ListingPage
      title="All products"
      products={loaded.products}
      empty="No products yet."
    />
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<ListingSkeleton titleWidth="w-48" />}>
      <ShopCatalog />
    </Suspense>
  );
}
