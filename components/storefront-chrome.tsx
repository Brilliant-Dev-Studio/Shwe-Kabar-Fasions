"use client";

import { usePathname } from "next/navigation";
import { CartDrawer } from "@/components/cart-drawer";
import { Footer } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { StoreProvider } from "@/components/store-context";

export function StorefrontChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  return (
    <StoreProvider>
      {!isAdmin && <SiteHeader />}
      {children}
      {!isAdmin && <Footer />}
      {!isAdmin && <CartDrawer />}
    </StoreProvider>
  );
}
