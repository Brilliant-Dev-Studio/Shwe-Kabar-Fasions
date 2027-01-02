import { connection } from "next/server";
import { products as seedProducts, type Product } from "@/lib/catalog";
import { loadStoreProducts, toShopProduct } from "@/lib/products-db";
import { publicDbError } from "@/lib/db";

export async function loadVisibleShopProducts(): Promise<{ products: Product[]; error?: string }> {
  await connection();
  try {
    const rows = await loadStoreProducts(false);
    return { products: rows.map(toShopProduct) };
  } catch (error) {
    return { products: seedProducts, error: publicDbError(error) };
  }
}

export async function loadShopProduct(id: string): Promise<Product | null> {
  await connection();
  try {
    const row = await loadStoreProducts(false).then((products) => products.find((product) => product.id === id) ?? null);
    return row ? toShopProduct(row) : null;
  } catch {
    return seedProducts.find((product) => product.id === id) ?? null;
  }
}

