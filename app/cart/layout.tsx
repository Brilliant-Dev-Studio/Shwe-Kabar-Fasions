import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Cart",
  description: "Review the Golden World items in your cart.",
  path: "/cart",
  index: false,
});

export default function CartLayout({ children }: { children: React.ReactNode }) {
  return children;
}
