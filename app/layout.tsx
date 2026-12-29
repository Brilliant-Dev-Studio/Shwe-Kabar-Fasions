import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Shwe Gabar",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="my">
      <body>{children}</body>
    </html>
  );
}
