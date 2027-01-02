import { products as seedProducts, type Product, type ProductColor } from "@/lib/catalog";
import { getPool } from "@/lib/db";
import { ensureAdultCategory } from "@/lib/subcategories-db";

export type StoreProduct = Product & {
  isHidden: boolean;
  lowStockThreshold: number;
  costPrice?: number;
  discountType?: "percent" | "fixed";
  discountValue?: number;
  taxPercent?: number;
  isPreorder?: boolean;
  preorderNote?: string;
  colorStock?: Record<string, number>;
  materials?: string[];
  sizePrices?: Record<string, number>;
  sizeDiscounts?: Record<string, number>;
  colorImages?: Record<string, string[]>;
};

type ProductRow = {
  id: string;
  name: string;
  name_my: string;
  category_id: string;
  subcategory_id: string;
  price: number;
  compare_at: number | null;
  sizes: string[];
  image: string;
  images: string[];
  size_images: Record<string, string[]>;
  description: string;
  material: string;
  care: string;
  sku: string;
  stock: number;
  colors: ProductColor[];
  best_seller: boolean;
  sold: number | null;
  is_hidden: boolean;
  low_stock_threshold: number;
  extra: Record<string, unknown> | null;
};

function asProduct(row: ProductRow): StoreProduct {
  const extra = row.extra ?? {};
  return {
    id: row.id,
    name: row.name,
    nameMy: row.name_my,
    categoryId: row.category_id,
    subcategoryId: row.subcategory_id,
    price: row.price,
    compareAt: row.compare_at ?? undefined,
    sizes: row.sizes ?? [],
    image: row.image,
    images: row.images ?? [row.image],
    sizeImages: row.size_images ?? {},
    description: row.description,
    material: row.material,
    care: row.care,
    sku: row.sku,
    stock: row.stock,
    colors: row.colors ?? [],
    bestSeller: row.best_seller,
    sold: row.sold ?? undefined,
    isHidden: row.is_hidden,
    lowStockThreshold: row.low_stock_threshold,
    costPrice: typeof extra.costPrice === "number" ? extra.costPrice : undefined,
    discountType: extra.discountType === "fixed" || extra.discountType === "percent" ? extra.discountType : undefined,
    discountValue: typeof extra.discountValue === "number" ? extra.discountValue : undefined,
    taxPercent: typeof extra.taxPercent === "number" ? extra.taxPercent : undefined,
    isPreorder: typeof extra.isPreorder === "boolean" ? extra.isPreorder : undefined,
    preorderNote: typeof extra.preorderNote === "string" ? extra.preorderNote : undefined,
    colorStock: extra.colorStock && typeof extra.colorStock === "object" ? (extra.colorStock as Record<string, number>) : undefined,
    materials: Array.isArray(extra.materials) ? (extra.materials as string[]) : undefined,
    sizePrices: extra.sizePrices && typeof extra.sizePrices === "object" ? (extra.sizePrices as Record<string, number>) : undefined,
    sizeDiscounts:
      extra.sizeDiscounts && typeof extra.sizeDiscounts === "object" ? (extra.sizeDiscounts as Record<string, number>) : undefined,
    colorImages:
      extra.colorImages && typeof extra.colorImages === "object" ? (extra.colorImages as Record<string, string[]>) : undefined,
  };
}

function extraFrom(product: Partial<StoreProduct>) {
  return {
    costPrice: product.costPrice,
    discountType: product.discountType,
    discountValue: product.discountValue,
    taxPercent: product.taxPercent,
    isPreorder: product.isPreorder,
    preorderNote: product.preorderNote,
    colorStock: product.colorStock,
    materials: product.materials,
    sizePrices: product.sizePrices,
    sizeDiscounts: product.sizeDiscounts,
    colorImages: product.colorImages,
  };
}

export async function ensureProductsTable() {
  await ensureAdultCategory();
  const pool = getPool();
  await pool.query(`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      name_my TEXT NOT NULL,
      category_id TEXT NOT NULL,
      subcategory_id TEXT NOT NULL DEFAULT '',
      price INTEGER NOT NULL,
      compare_at INTEGER,
      sizes JSONB NOT NULL,
      image TEXT NOT NULL,
      images JSONB NOT NULL,
      size_images JSONB NOT NULL,
      description TEXT NOT NULL,
      material TEXT NOT NULL,
      care TEXT NOT NULL,
      sku TEXT NOT NULL,
      stock INTEGER NOT NULL,
      colors JSONB NOT NULL,
      best_seller BOOLEAN NOT NULL DEFAULT FALSE,
      sold INTEGER,
      is_hidden BOOLEAN NOT NULL DEFAULT FALSE,
      low_stock_threshold INTEGER NOT NULL DEFAULT 8,
      extra JSONB NOT NULL DEFAULT '{}'::jsonb
    )
  `);
  const count = await pool.query<{ count: string }>("SELECT COUNT(*)::text AS count FROM products");
  if (Number(count.rows[0]?.count ?? 0) > 0) return;
  for (const product of seedProducts) {
    await insertProduct({
      ...product,
      isHidden: false,
      lowStockThreshold: 8,
    });
  }
}

async function insertProduct(product: StoreProduct) {
  const pool = getPool();
  await pool.query(
    `INSERT INTO products (
      id, name, name_my, category_id, subcategory_id, price, compare_at, sizes, image, images,
      size_images, description, material, care, sku, stock, colors, best_seller, sold, is_hidden,
      low_stock_threshold, extra
    ) VALUES (
      $1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9,$10::jsonb,$11::jsonb,$12,$13,$14,$15,$16,$17::jsonb,$18,$19,$20,$21,$22::jsonb
    )
    `,
    [
      product.id,
      product.name,
      product.nameMy,
      product.categoryId,
      product.subcategoryId,
      product.price,
      product.compareAt ?? null,
      JSON.stringify(product.sizes),
      product.image,
      JSON.stringify(product.images),
      JSON.stringify(product.sizeImages),
      product.description,
      product.material,
      product.care,
      product.sku,
      product.stock,
      JSON.stringify(product.colors),
      Boolean(product.bestSeller),
      product.sold ?? null,
      product.isHidden,
      product.lowStockThreshold,
      JSON.stringify(extraFrom(product)),
    ],
  );
}

export async function loadStoreProducts(includeHidden = false): Promise<StoreProduct[]> {
  await ensureProductsTable();
  const pool = getPool();
  const result = await pool.query<ProductRow>(
    `SELECT * FROM products ${includeHidden ? "" : "WHERE is_hidden = FALSE"} ORDER BY name ASC, id ASC`,
  );
  return result.rows.map(asProduct);
}

export async function loadStoreProduct(id: string, includeHidden = false): Promise<StoreProduct | null> {
  await ensureProductsTable();
  const pool = getPool();
  const result = await pool.query<ProductRow>(
    `SELECT * FROM products WHERE id = $1 ${includeHidden ? "" : "AND is_hidden = FALSE"}`,
    [id],
  );
  return result.rows[0] ? asProduct(result.rows[0]) : null;
}

export async function createStoreProduct(input: Omit<StoreProduct, "id"> & { id?: string }) {
  await ensureProductsTable();
  const id = input.id?.trim() || `item-${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`;
  const product: StoreProduct = {
    ...input,
    id,
    isHidden: Boolean(input.isHidden),
    lowStockThreshold: input.lowStockThreshold || 8,
  };
  await insertProduct(product);
  return product;
}

export async function updateStoreProduct(id: string, patch: Partial<StoreProduct>) {
  await ensureProductsTable();
  const current = await loadStoreProduct(id, true);
  if (!current) throw new Error("That product was not found.");
  const next: StoreProduct = { ...current, ...patch, id };
  const pool = getPool();
  await pool.query(
    `UPDATE products SET
      name = $2, name_my = $3, category_id = $4, subcategory_id = $5, price = $6, compare_at = $7,
      sizes = $8::jsonb, image = $9, images = $10::jsonb, size_images = $11::jsonb, description = $12,
      material = $13, care = $14, sku = $15, stock = $16, colors = $17::jsonb, best_seller = $18, sold = $19,
      is_hidden = $20, low_stock_threshold = $21, extra = $22::jsonb
     WHERE id = $1`,
    [
      id,
      next.name,
      next.nameMy,
      next.categoryId,
      next.subcategoryId,
      next.price,
      next.compareAt ?? null,
      JSON.stringify(next.sizes),
      next.image,
      JSON.stringify(next.images),
      JSON.stringify(next.sizeImages),
      next.description,
      next.material,
      next.care,
      next.sku,
      next.stock,
      JSON.stringify(next.colors),
      Boolean(next.bestSeller),
      next.sold ?? null,
      next.isHidden,
      next.lowStockThreshold,
      JSON.stringify(extraFrom(next)),
    ],
  );
  return next;
}

export async function deleteStoreProduct(id: string) {
  await ensureProductsTable();
  const pool = getPool();
  const result = await pool.query("DELETE FROM products WHERE id = $1", [id]);
  if (!result.rowCount) throw new Error("That product was not found.");
}

export function toShopProduct(product: StoreProduct): Product {
  return {
    id: product.id,
    name: product.name,
    nameMy: product.nameMy,
    categoryId: product.categoryId,
    subcategoryId: product.subcategoryId,
    price: product.price,
    compareAt: product.compareAt,
    sizes: product.sizes,
    image: product.image,
    images: product.images,
    sizeImages: product.sizeImages,
    description: product.description,
    material: product.material,
    care: product.care,
    sku: product.sku,
    stock: product.stock,
    colors: product.colors,
    bestSeller: product.bestSeller,
    sold: product.sold,
  };
}
