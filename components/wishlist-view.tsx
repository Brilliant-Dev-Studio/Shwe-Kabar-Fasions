"use client";

import { ListingPage } from "@/components/listing-page";
import { useStore } from "@/components/store-context";
import { products } from "@/lib/catalog";

export function WishlistView() {
  const { wishlist } = useStore();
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
