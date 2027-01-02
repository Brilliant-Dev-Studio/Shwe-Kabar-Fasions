import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Orders",
  description: "View your Golden World orders.",
  path: "/orders",
  index: false,
});

export default function OrdersLayout({ children }: { children: React.ReactNode }) {
  return children;
}
