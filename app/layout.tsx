import type { Metadata } from "next";
import { Suspense } from "react";
import { StorefrontChrome } from "@/components/storefront-chrome";
import { StorefrontChromeSkeleton } from "@/components/skeleton";
import { loadFilterCategories } from "@/lib/categories-db";
import { loadVisibleShopProducts } from "@/lib/storefront-load";
import "./fonts.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Golden World | ရွှေကမ္ဘာ အထည်ဆိုင်",
  description: "မိသားစုဝတ်စုံ၊ ထီး၊ မိုးကာ၊ စောင်နှင့် အိမ်သုံးအထည်များ ဝယ်ယူရန် ရွှေကမ္ဘာ အထည်ဆိုင်",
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
