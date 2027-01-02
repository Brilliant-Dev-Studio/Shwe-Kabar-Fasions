import { ListingPage } from "@/components/listing-page";
import { ListingSkeleton } from "@/components/skeleton";
import { saleProducts } from "@/lib/storefront-catalog";
import { loadVisibleShopProducts } from "@/lib/storefront-load";
import { Suspense } from "react";

async function SaleCatalog() {
  const loaded = await loadVisibleShopProducts();
  return (
    <ListingPage
      title="Sale items"
      products={saleProducts(loaded.products)}
      empty="No sale items right now."
    />
  );
}

export default function SalePage() {
  return (
    <Suspense fallback={<ListingSkeleton titleWidth="w-40" />}>
      <SaleCatalog />
    </Suspense>
  );
}
