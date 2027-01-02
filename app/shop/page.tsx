import { ListingPage } from "@/components/listing-page";
import { ListingSkeleton } from "@/components/skeleton";
import { loadVisibleShopProducts } from "@/lib/storefront-load";
import { Suspense } from "react";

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
