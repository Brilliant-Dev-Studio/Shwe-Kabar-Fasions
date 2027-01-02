import type { AdminCategory, AdminHeroSlide, AdminProduct } from "@/lib/admin-store";
import type { AdminCategoryTree } from "@/lib/subcategories-db";
import type { HeroSlide } from "@/lib/hero-types";
import type { StoreProduct } from "@/lib/products-db";

const previewHeaders = { "x-gw-admin-preview": "1" };

async function readJson<T>(response: Response) {
  const body = (await response.json()) as T & { error?: string };
  if (!response.ok) throw new Error(body.error ?? "Request failed.");
  return body;
}

export function categoriesFromTree(tree: AdminCategoryTree[]): AdminCategory[] {
  const rows: AdminCategory[] = [];
  for (const category of tree) {
    rows.push({
      id: category.id,
      name: category.name,
      nameEn: category.nameEn,
      parentId: null,
    });
    for (const subcategory of category.subcategories) {
      rows.push({
        id: `${category.id}-${subcategory.id}`,
        name: subcategory.name,
        nameEn: subcategory.name,
        parentId: category.id,
      });
    }
  }
  return rows;
}

export async function fetchAdminCatalog() {
  const [productsResponse, categoriesResponse, slidesResponse] = await Promise.all([
    fetch("/api/admin/products", { headers: previewHeaders }),
    fetch("/api/admin/categories", { headers: previewHeaders }),
    fetch("/api/admin/hero", { headers: previewHeaders }),
  ]);
  const productsBody = await readJson<{ products: StoreProduct[] }>(productsResponse);
  const categoriesBody = await readJson<{ categories: AdminCategoryTree[] }>(categoriesResponse);
  const slidesBody = await readJson<{ slides: HeroSlide[] }>(slidesResponse);
  return {
    products: productsBody.products as AdminProduct[],
    categories: categoriesFromTree(categoriesBody.categories),
    slides: slidesBody.slides as AdminHeroSlide[],
  };
}

export async function saveAdminProduct(product: Omit<AdminProduct, "id"> & { id?: string }) {
  const response = await fetch("/api/admin/products", {
    method: product.id ? "PATCH" : "POST",
    headers: { ...previewHeaders, "Content-Type": "application/json" },
    body: JSON.stringify(product),
  });
  return readJson<{ product: AdminProduct; products: AdminProduct[] }>(response);
}

export async function patchAdminProduct(id: string, patch: Partial<AdminProduct>) {
  const response = await fetch("/api/admin/products", {
    method: "PATCH",
    headers: { ...previewHeaders, "Content-Type": "application/json" },
    body: JSON.stringify({ id, ...patch }),
  });
  return readJson<{ product: AdminProduct; products: AdminProduct[] }>(response);
}

export async function deleteAdminProduct(id: string) {
  const response = await fetch("/api/admin/products", {
    method: "DELETE",
    headers: { ...previewHeaders, "Content-Type": "application/json" },
    body: JSON.stringify({ id }),
  });
  return readJson<{ products: AdminProduct[] }>(response);
}

export async function createAdminCategory(nameEn: string) {
  const response = await fetch("/api/admin/categories", {
    method: "POST",
    headers: { ...previewHeaders, "Content-Type": "application/json" },
    body: JSON.stringify({ nameEn }),
  });
  return readJson<{ categories: AdminCategoryTree[] }>(response);
}

export async function renameAdminCategory(id: string, nameEn: string) {
  const response = await fetch("/api/admin/categories", {
    method: "PATCH",
    headers: { ...previewHeaders, "Content-Type": "application/json" },
    body: JSON.stringify({ id, nameEn }),
  });
  return readJson<{ categories: AdminCategoryTree[] }>(response);
}

export async function deleteAdminCategory(id: string) {
  const response = await fetch("/api/admin/categories", {
    method: "DELETE",
    headers: { ...previewHeaders, "Content-Type": "application/json" },
    body: JSON.stringify({ id }),
  });
  return readJson<{ categories: AdminCategoryTree[] }>(response);
}

export async function createAdminSlide(slide: Omit<AdminHeroSlide, "id" | "order">) {
  const response = await fetch("/api/admin/hero", {
    method: "POST",
    headers: { ...previewHeaders, "Content-Type": "application/json" },
    body: JSON.stringify(slide),
  });
  return readJson<{ slides: AdminHeroSlide[] }>(response);
}

export async function patchAdminSlide(id: string, patch: Partial<AdminHeroSlide> & { direction?: -1 | 1 }) {
  const response = await fetch("/api/admin/hero", {
    method: "PATCH",
    headers: { ...previewHeaders, "Content-Type": "application/json" },
    body: JSON.stringify({ id, ...patch }),
  });
  return readJson<{ slides: AdminHeroSlide[] }>(response);
}

export async function deleteAdminSlide(id: string) {
  const response = await fetch("/api/admin/hero", {
    method: "DELETE",
    headers: { ...previewHeaders, "Content-Type": "application/json" },
    body: JSON.stringify({ id }),
  });
  return readJson<{ slides: AdminHeroSlide[] }>(response);
}
