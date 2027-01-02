import type { Metadata } from "next";
import { Suspense } from "react";
import { StorefrontChrome } from "@/components/storefront-chrome";
import { StorefrontChromeSkeleton } from "@/components/skeleton";
import { loadFilterCategories } from "@/lib/categories-db";
import { SITE_DESCRIPTION, SITE_NAME, SITE_NAME_MY, siteUrl } from "@/lib/seo";
import { loadVisibleShopProducts } from "@/lib/storefront-load";
import "./fonts.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: `${SITE_NAME} | ${SITE_NAME_MY}`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "Golden World",
    "ရွှေကမ္ဘာ",
    "Mandalay clothing",
    "Myanmar fashion",
    "umbrellas",
    "raincoats",
    "blankets",
  ],
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "my_MM",
    url: "/",
    siteName: SITE_NAME,
    title: `${SITE_NAME} | ${SITE_NAME_MY}`,
    description: SITE_DESCRIPTION,
    images: [{ url: "/logo.png", alt: `${SITE_NAME} ${SITE_NAME_MY}` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} | ${SITE_NAME_MY}`,
    description: SITE_DESCRIPTION,
    images: ["/logo.png"],
  },
  robots: { index: true, follow: true },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", type: "image/png", sizes: "192x192" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/manifest.webmanifest",
};

async function StorefrontWithCategories({ children }: { children: React.ReactNode }) {
  const [loaded, catalog] = await Promise.all([
    loadFilterCategories(),
    loadVisibleShopProducts(),
  ]);
  return (
    <StorefrontChrome
      categories={loaded.categories}
      categoryError={loaded.error}
      products={catalog.products}
      catalogError={catalog.error}
    >
      {children}
    </StorefrontChrome>
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="my" className="antialiased">
      <body>
        <Suspense fallback={<StorefrontChromeSkeleton />}>
          <StorefrontWithCategories>{children}</StorefrontWithCategories>
        </Suspense>
      </body>
    </html>
  );
}
