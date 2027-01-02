import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Checkout",
  description: "Review delivery details for your Golden World order.",
  path: "/checkout",
  index: false,
});

export default function CheckoutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
