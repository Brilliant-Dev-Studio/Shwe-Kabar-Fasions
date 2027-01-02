import { getCategory, type Category, type Subcategory } from "@/lib/catalog";
import { getPool } from "@/lib/db";

export type AdminCategoryTree = {
  id: string;
  name: string;
  nameEn: string;
  browse: boolean;
  subcategories: Array<Subcategory & { sortOrder: number }>;
};

type CategoryRow = {
  id: string;
  name: string;
  name_en: string;
  browse: boolean;
};

type SubcategoryRow = {
  category_id: string;
  id: string;
  name: string;
  sort_order: number;
};

function nextSubcategoryId(existing: string[]) {
  const numeric = existing
    .map((id) => Number(id))
    .filter((value) => Number.isInteger(value) && value > 0);
  return String((numeric.length ? Math.max(...numeric) : 0) + 1);
}

export async function ensureAdultCategory() {
  const adult = getCategory("adult");
  if (!adult) return;
  const pool = getPool();
  const existing = await pool.query("SELECT id FROM categories WHERE id = $1", [adult.id]);
  if (existing.rowCount) return;
  await pool.query(
    `INSERT INTO categories (id, name, name_en, sort_order, browse)
     VALUES ($1, $2, $3, $4, FALSE)`,
    [adult.id, adult.name, adult.nameEn, 99],
  );
  for (const [index, sub] of adult.subcategories.entries()) {
    await pool.query(
      `INSERT INTO subcategories (category_id, id, name, sort_order)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (category_id, id) DO NOTHING`,
      [adult.id, sub.id, sub.name, index + 1],
    );
  }
}

export async function loadAdminCategoryTree(): Promise<AdminCategoryTree[]> {
  await ensureAdultCategory();
  const pool = getPool();
  const categoryResult = await pool.query<CategoryRow>(
    `SELECT id, name, name_en, browse
     FROM categories
     ORDER BY sort_order ASC, id ASC`,
  );
  const subcategoryResult = await pool.query<SubcategoryRow>(
    `SELECT category_id, id, name, sort_order
     FROM subcategories
     ORDER BY category_id ASC, sort_order ASC, id ASC`,
  );
  const subsByCategory = new Map<string, Array<Subcategory & { sortOrder: number }>>();
  for (const row of subcategoryResult.rows) {
    const list = subsByCategory.get(row.category_id) ?? [];
    list.push({ id: row.id, name: row.name, sortOrder: row.sort_order });
    subsByCategory.set(row.category_id, list);
  }
  return categoryResult.rows.map((row) => ({
    id: row.id,
    name: row.name,
    nameEn: row.name_en,
    browse: row.browse,
    subcategories: subsByCategory.get(row.id) ?? [],
  }));
}

export async function createSubcategory(categoryId: string, name: string) {
  const trimmed = name.trim();
  if (!categoryId || !trimmed) {
    throw new Error("Choose a category and enter a subcategory name.");
  }
  await ensureAdultCategory();
  const pool = getPool();
  const category = await pool.query("SELECT id FROM categories WHERE id = $1", [categoryId]);
  if (!category.rowCount) throw new Error("That category was not found.");
  const existing = await pool.query<{ id: string; name: string; sort_order: number }>(
    `SELECT id, name, sort_order FROM subcategories WHERE category_id = $1`,
    [categoryId],
  );
  if (existing.rows.some((row) => row.name.toLowerCase() === trimmed.toLowerCase())) {
    throw new Error("That subcategory already exists in this category.");
  }
  const id = nextSubcategoryId(existing.rows.map((row) => row.id));
  const sortOrder = (existing.rows.reduce((max, row) => Math.max(max, row.sort_order), 0) || 0) + 1;
  await pool.query(
    `INSERT INTO subcategories (category_id, id, name, sort_order)
     VALUES ($1, $2, $3, $4)`,
    [categoryId, id, trimmed, sortOrder],
  );
  return { categoryId, id, name: trimmed, sortOrder };
}

export async function renameSubcategory(categoryId: string, id: string, name: string) {
  const trimmed = name.trim();
  if (!categoryId || !id || !trimmed) {
    throw new Error("Enter a subcategory name.");
  }
  const pool = getPool();
  const duplicate = await pool.query(
    `SELECT id FROM subcategories
     WHERE category_id = $1 AND lower(name) = lower($2) AND id <> $3`,
    [categoryId, trimmed, id],
  );
  if (duplicate.rowCount) {
    throw new Error("That subcategory already exists in this category.");
  }
  const result = await pool.query(
    `UPDATE subcategories SET name = $1 WHERE category_id = $2 AND id = $3`,
    [trimmed, categoryId, id],
  );
  if (!result.rowCount) throw new Error("That subcategory was not found.");
  return { categoryId, id, name: trimmed };
}

export async function deleteSubcategory(categoryId: string, id: string) {
  const pool = getPool();
  const result = await pool.query(
    `DELETE FROM subcategories WHERE category_id = $1 AND id = $2`,
    [categoryId, id],
  );
  if (!result.rowCount) throw new Error("That subcategory was not found.");
}

export function asStoreCategory(tree: AdminCategoryTree): Category {
  return {
    id: tree.id as Category["id"],
    name: tree.name,
    nameEn: tree.nameEn,
    subcategories: tree.subcategories.map(({ id, name }) => ({ id, name })),
  };
}

function slugify(value: string) {
  const slug = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || `cat-${Date.now().toString(36)}`;
}

export async function createCategory(nameEn: string, nameMy?: string) {
  const trimmed = nameEn.trim();
  if (!trimmed) throw new Error("Enter a category name.");
  await ensureAdultCategory();
  const pool = getPool();
  const existing = await pool.query<{ id: string; name_en: string; sort_order: number }>(
    "SELECT id, name_en, sort_order FROM categories",
  );
  if (existing.rows.some((row) => row.name_en.toLowerCase() === trimmed.toLowerCase())) {
    throw new Error("That category already exists.");
  }
  let id = slugify(trimmed);
  if (existing.rows.some((row) => row.id === id)) id = `${id}-${Date.now().toString(36).slice(-4)}`;
  const sortOrder = (existing.rows.reduce((max, row) => Math.max(max, row.sort_order), 0) || 0) + 1;
  await pool.query(
    `INSERT INTO categories (id, name, name_en, sort_order, browse)
     VALUES ($1, $2, $3, $4, TRUE)`,
    [id, nameMy?.trim() || trimmed, trimmed, sortOrder],
  );
  return { id, name: nameMy?.trim() || trimmed, nameEn: trimmed, browse: true, subcategories: [] };
}

export async function renameCategory(id: string, nameEn: string) {
  const trimmed = nameEn.trim();
  if (!id || !trimmed) throw new Error("Enter a category name.");
  const pool = getPool();
  const current = await pool.query<{ name: string; name_en: string }>(
    "SELECT name, name_en FROM categories WHERE id = $1",
    [id],
  );
  if (!current.rowCount) throw new Error("That category was not found.");
  const duplicate = await pool.query(
    "SELECT id FROM categories WHERE lower(name_en) = lower($1) AND id <> $2",
    [trimmed, id],
  );
  if (duplicate.rowCount) throw new Error("That category already exists.");
  const nextName = current.rows[0].name === current.rows[0].name_en ? trimmed : current.rows[0].name;
  await pool.query("UPDATE categories SET name = $2, name_en = $3 WHERE id = $1", [id, nextName, trimmed]);
  return { id, name: nextName, nameEn: trimmed };
}

export async function deleteCategory(id: string) {
  if (!id) throw new Error("Choose a category.");
  if (id === "adult") throw new Error("The adult category stays in place.");
  const pool = getPool();
  const used = await pool
    .query("SELECT id FROM products WHERE category_id = $1 LIMIT 1", [id])
    .catch(() => ({ rowCount: 0 }));
  if (used.rowCount) throw new Error("Move or delete products in this category first.");
  const result = await pool.query("DELETE FROM categories WHERE id = $1", [id]);
  if (!result.rowCount) throw new Error("That category was not found.");
}
