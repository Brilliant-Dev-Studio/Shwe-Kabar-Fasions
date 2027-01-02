import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "My Account",
  description: "Manage your Golden World customer account.",
  path: "/account",
  index: false,
});

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return children;
}
