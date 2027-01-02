"use client";

import { ListingPage } from "@/components/listing-page";
import { ListingSkeleton } from "@/components/skeleton";
import { useStore } from "@/components/store-context";
import { useCatalog } from "@/components/catalog-context";

export function WishlistView() {
  const { wishlist, ready } = useStore();
  const { products } = useCatalog();
  if (!ready) return <ListingSkeleton titleWidth="w-36" />;
  const saved = products.filter((product) => wishlist.includes(product.id));
  return (
    <ListingPage
      title="Wishlist"
      subtitle="သိမ်းထားသော အထည်များ"
      products={saved}
      empty="Tap the heart on a product to save it here."
    />
  );
}
