import { connection } from "next/server";
import { getPool, publicDbError } from "@/lib/db";
import { getCategory, type Category, type Subcategory } from "@/lib/catalog";
import { ensureAdultCategory } from "@/lib/subcategories-db";

type CategoryRow = {
  id: string;
  name: string;
  name_en: string;
};

type SubcategoryRow = {
  category_id: string;
  id: string;
  name: string;
};

export type CategoryLoad = {
  categories: Category[];
  source: "database" | "error";
  error?: string;
};

async function queryCategories(browseOnly: boolean) {
  const pool = getPool();
  const categoryResult = await pool.query<CategoryRow>(
    `SELECT id, name, name_en
     FROM categories
     ${browseOnly ? "WHERE browse = TRUE" : ""}
     ORDER BY sort_order ASC, id ASC`,
  );
  const subcategoryResult = await pool.query<SubcategoryRow>(
    `SELECT category_id, id, name
     FROM subcategories
     ORDER BY category_id ASC, sort_order ASC, id ASC`,
  );
  const subsByCategory = new Map<string, Subcategory[]>();
  for (const row of subcategoryResult.rows) {
    const list = subsByCategory.get(row.category_id) ?? [];
    list.push({ id: row.id, name: row.name });
    subsByCategory.set(row.category_id, list);
  }
  return categoryResult.rows.map((row) => ({
    id: row.id,
    name: row.name,
    nameEn: row.name_en,
    subcategories: subsByCategory.get(row.id) ?? [],
  }));
}

export async function loadBrowseCategories(): Promise<CategoryLoad> {
  await connection();
  try {
    await ensureAdultCategory();
    return { categories: await queryCategories(true), source: "database" };
  } catch (error) {
    return {
      categories: [],
      source: "error",
      error: publicDbError(error),
    };
  }
}

export async function loadCategory(id: string): Promise<Category | null> {
  await connection();
  await ensureAdultCategory();
  const categories = await queryCategories(false);
  return categories.find((category) => category.id === id) ?? null;
}

export async function loadFilterCategories(): Promise<CategoryLoad> {
  const loaded = await loadBrowseCategories();
  if (loaded.source === "error") return loaded;
  if (loaded.categories.some((category) => category.id === "adult")) return loaded;
  const adult = await loadCategory("adult");
  if (adult) {
    return { ...loaded, categories: [...loaded.categories, adult] };
  }
  const fallback = getCategory("adult");
  if (fallback) {
    return { ...loaded, categories: [...loaded.categories, fallback] };
  }
  return loaded;
}
