import type { Metadata } from "next";
import type { Category, Product } from "@/lib/catalog";

export const SITE_NAME = "Golden World";
export const SITE_NAME_MY = "ရွှေကမ္ဘာ အထည်ဆိုင်";
export const SITE_DESCRIPTION =
  "Shop family clothing, umbrellas, raincoats, blankets, and household textiles at Golden World ရွှေကမ္ဘာ အထည်ဆိုင် in Mandalay.";
export const SITE_EMAIL = "info@goldenworldfashion.com";
export const SITE_PHONE = "+959765118862";
export const SITE_ADDRESS = {
  streetAddress: "N-11, 27th Street, between 84th and 85th Streets",
  addressLocality: "Mandalay",
  addressCountry: "MM",
};

export const SOCIAL_PROFILES = [
  "https://www.facebook.com/GoldenWorldFashion/",
  "https://www.tiktok.com/@goldenworldfashion",
  "https://www.instagram.com/goldenworldfashionwholesale",
  "https://t.me/GoldenWorldFashionWholesale",
];

export function siteUrl() {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  return (fromEnv || "https://www.goldenworldfashions.com").replace(/\/$/, "");
}

export function absoluteUrl(path = "/") {
  if (/^https?:\/\//i.test(path)) return path;
  return `${siteUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}

export function pageMetadata({
  title,
  description,
  path,
  image = "/logo.png",
  index = true,
  absoluteTitle = false,
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
  index?: boolean;
  absoluteTitle?: boolean;
}): Metadata {
  const url = absoluteUrl(path);
  const imageUrl = absoluteUrl(image);
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    robots: index ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: {
      type: "website",
      locale: "my_MM",
      url,
      siteName: SITE_NAME,
      title,
      description,
      images: [{ url: imageUrl, alt: `${SITE_NAME} ${SITE_NAME_MY}` }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

export function productImage(product: Product) {
  const src = product.image || product.images[0] || "/logo.png";
  if (src.startsWith("data:") || src.startsWith("blob:")) return "/logo.png";
  return src;
}

export function storeJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ClothingStore",
    name: SITE_NAME,
    alternateName: SITE_NAME_MY,
    url: siteUrl(),
    logo: absoluteUrl("/logo.png"),
    image: absoluteUrl("/logo.png"),
    email: SITE_EMAIL,
    telephone: SITE_PHONE,
    address: {
      "@type": "PostalAddress",
      ...SITE_ADDRESS,
    },
    sameAs: SOCIAL_PROFILES,
  };
}

export function productJsonLd(product: Product) {
  const image = absoluteUrl(productImage(product));
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    alternateName: product.nameMy,
    description: product.description,
    sku: product.sku,
    image,
    brand: {
      "@type": "Brand",
      name: SITE_NAME,
    },
    offers: {
      "@type": "Offer",
      url: absoluteUrl(`/product/${product.id}`),
      priceCurrency: "MMK",
      price: product.price,
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
    },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function categoryMetadata(category: Category): Metadata {
  return pageMetadata({
    title: `${category.nameEn} · ${category.name}`,
    description: `Shop ${category.nameEn} (${category.name}) at Golden World ရွှေကမ္ဘာ အထည်ဆိုင်.`,
    path: `/category/${category.id}`,
  });
}
