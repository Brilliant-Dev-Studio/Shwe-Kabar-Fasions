import { CartDrawer } from "@/components/cart-drawer";
import { Footer, HomeContent } from "@/components/home-sections";
import { SiteHeader } from "@/components/site-header";
import { StoreProvider } from "@/components/store-context";

export default function Home() {
  return (
    <StoreProvider>
      <SiteHeader />
      <HomeContent />
      <Footer />
      <CartDrawer />
    </StoreProvider>
  );
}
