import { ListingPage } from "@/components/listing-page";
import { ListingSkeleton } from "@/components/skeleton";
import { bestSellerProducts } from "@/lib/storefront-catalog";
import { loadVisibleShopProducts } from "@/lib/storefront-load";
import { Suspense } from "react";

async function BestSellingCatalog() {
  const loaded = await loadVisibleShopProducts();
  return (
    <ListingPage
      title="Best selling"
      products={bestSellerProducts(loaded.products)}
      empty="No best sellers yet."
    />
  );
}

export default function BestSellingPage() {
  return (
    <Suspense fallback={<ListingSkeleton titleWidth="w-48" />}>
      <BestSellingCatalog />
    </Suspense>
  );
}
