import { ListingPage } from "@/components/listing-page";
import { products } from "@/lib/catalog";

export default function ShopPage() {
  return (
    <ListingPage
      title="All products"
      products={products}
      empty="No products yet."
    />
  );
}
