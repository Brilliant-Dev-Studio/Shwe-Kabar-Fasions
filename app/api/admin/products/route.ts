import { previewAllowed, previewUnauthorized } from "@/lib/admin-preview-request";
import { publicDbError } from "@/lib/db";
import {
  createStoreProduct,
  deleteStoreProduct,
  loadStoreProducts,
  updateStoreProduct,
  type StoreProduct,
} from "@/lib/products-db";

export async function GET(request: Request) {
  if (!previewAllowed(request)) return previewUnauthorized();
  try {
    return Response.json({ products: await loadStoreProducts(true) });
  } catch (error) {
    return Response.json({ error: publicDbError(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!previewAllowed(request)) return previewUnauthorized();
  try {
    const body = (await request.json()) as Omit<StoreProduct, "id"> & { id?: string };
    const product = await createStoreProduct(body);
    return Response.json({ product, products: await loadStoreProducts(true) });
  } catch (error) {
    return Response.json({ error: publicDbError(error) }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  if (!previewAllowed(request)) return previewUnauthorized();
  try {
    const body = (await request.json()) as { id?: string } & Partial<StoreProduct>;
    if (!body.id) throw new Error("Choose a product.");
    const { id, ...patch } = body;
    const product = await updateStoreProduct(id, patch);
    return Response.json({ product, products: await loadStoreProducts(true) });
  } catch (error) {
    return Response.json({ error: publicDbError(error) }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  if (!previewAllowed(request)) return previewUnauthorized();
  try {
    const body = (await request.json()) as { id?: string };
    if (!body.id) throw new Error("Choose a product.");
    await deleteStoreProduct(body.id);
    return Response.json({ products: await loadStoreProducts(true) });
  } catch (error) {
    return Response.json({ error: publicDbError(error) }, { status: 400 });
  }
}
