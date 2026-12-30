import { ListingPage } from "@/components/listing-page";
import { bestSellers } from "@/lib/catalog";

export default function BestSellingPage() {
  return (
    <ListingPage
      title="Best selling"
      products={bestSellers}
      empty="No best sellers yet."
    />
  );
}
