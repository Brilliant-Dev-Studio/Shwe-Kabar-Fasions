import type { Metadata } from "next";
import { Noto_Sans_Myanmar, Poppins } from "next/font/google";
import { CartDrawer } from "@/components/cart-drawer";
import { Footer } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { StoreProvider } from "@/components/store-context";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  adjustFontFallback: false,
});

const myanmar = Noto_Sans_Myanmar({
  subsets: ["myanmar"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-myanmar",
});

export const metadata: Metadata = {
  title: "Golden World | ရွှေကမ္ဘာ အထည်ဆိုင်",
  description: "မိသားစုဝတ်စုံ၊ ထီး၊ မိုးကာ၊ စောင်နှင့် အိမ်သုံးအထည်များ ဝယ်ယူရန် ရွှေကမ္ဘာ အထည်ဆိုင်",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="my" className={`${poppins.variable} ${myanmar.variable} antialiased`}>
      <body>
        <StoreProvider>
          <SiteHeader />
          {children}
          <Footer />
          <CartDrawer />
        </StoreProvider>
      </body>
    </html>
  );
}
