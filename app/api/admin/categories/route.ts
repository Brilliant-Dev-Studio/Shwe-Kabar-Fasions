import { previewAllowed, previewUnauthorized } from "@/lib/admin-preview-request";
import { publicDbError } from "@/lib/db";
import {
  createCategory,
  deleteCategory,
  loadAdminCategoryTree,
  renameCategory,
} from "@/lib/subcategories-db";

export async function GET(request: Request) {
  if (!previewAllowed(request)) return previewUnauthorized();
  try {
    return Response.json({ categories: await loadAdminCategoryTree() });
  } catch (error) {
    return Response.json({ error: publicDbError(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!previewAllowed(request)) return previewUnauthorized();
  try {
    const body = (await request.json()) as { nameEn?: string; name?: string };
    const category = await createCategory(body.nameEn ?? "", body.name);
    return Response.json({ category, categories: await loadAdminCategoryTree() });
  } catch (error) {
    return Response.json({ error: publicDbError(error) }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  if (!previewAllowed(request)) return previewUnauthorized();
  try {
    const body = (await request.json()) as { id?: string; nameEn?: string };
    const category = await renameCategory(body.id ?? "", body.nameEn ?? "");
    return Response.json({ category, categories: await loadAdminCategoryTree() });
  } catch (error) {
    return Response.json({ error: publicDbError(error) }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  if (!previewAllowed(request)) return previewUnauthorized();
  try {
    const body = (await request.json()) as { id?: string };
    await deleteCategory(body.id ?? "");
    return Response.json({ categories: await loadAdminCategoryTree() });
  } catch (error) {
    return Response.json({ error: publicDbError(error) }, { status: 400 });
  }
}
