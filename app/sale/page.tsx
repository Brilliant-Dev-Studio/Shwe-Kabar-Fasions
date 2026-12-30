import { ListingPage } from "@/components/listing-page";
import { saleItems } from "@/lib/catalog";

export default function SalePage() {
  return (
    <ListingPage
      title="Sale items"
      products={saleItems}
      empty="No sale items right now."
    />
  );
}
