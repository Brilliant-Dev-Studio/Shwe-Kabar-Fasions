import type { MetadataRoute } from "next";
import { loadFilterCategories } from "@/lib/categories-db";
import { loadVisibleShopProducts } from "@/lib/storefront-load";
import { absoluteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [catalog, categories] = await Promise.all([loadVisibleShopProducts(), loadFilterCategories()]);
  const now = new Date();
  const pages: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: absoluteUrl("/shop"), lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: absoluteUrl("/sale"), lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: absoluteUrl("/best-selling"), lastModified: now, changeFrequency: "daily", priority: 0.8 },
  ];

  for (const category of categories.categories) {
    pages.push({
      url: absoluteUrl(`/category/${category.id}`),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    });
  }

  for (const product of catalog.products) {
    pages.push({
      url: absoluteUrl(`/product/${product.id}`),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.6,
    });
  }

  return pages;
}
