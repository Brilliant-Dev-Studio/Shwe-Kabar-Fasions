import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Wishlist",
  description: "Saved Golden World products.",
  path: "/wishlist",
  index: false,
});

export default function WishlistLayout({ children }: { children: React.ReactNode }) {
  return children;
}
