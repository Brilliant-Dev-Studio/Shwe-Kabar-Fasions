import type { Category, Product } from "@/lib/catalog";

export function saleProducts(products: Product[]) {
  return products.filter((product) => product.compareAt);
}

export function bestSellerProducts(products: Product[]) {
  return products
    .filter((product) => product.bestSeller)
    .sort((a, b) => (b.sold ?? 0) - (a.sold ?? 0));
}

export function productsInCategory(products: Product[], categoryId: string, subcategoryId?: string) {
  return products.filter(
    (product) =>
      product.categoryId === categoryId && (!subcategoryId || product.subcategoryId === subcategoryId),
  );
}

export function searchCatalog(products: Product[], categories: Category[], query: string) {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];
  return products.filter((product) => {
    const category = categories.find((item) => item.id === product.categoryId);
    const sub = category?.subcategories.find((item) => item.id === product.subcategoryId)?.name ?? "";
    return [product.name, product.nameMy, category?.name, category?.nameEn, sub]
      .filter(Boolean)
      .some((text) => text!.toLowerCase().includes(needle));
  });
}

export function relatedCatalogProducts(products: Product[], product: Product, limit = 4) {
  return products
    .filter((item) => item.categoryId === product.categoryId && item.id !== product.id)
    .slice(0, limit);
}
