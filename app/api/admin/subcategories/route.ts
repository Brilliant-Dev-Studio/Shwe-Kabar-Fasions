import { publicDbError } from "@/lib/db";
import {
  createSubcategory,
  deleteSubcategory,
  loadAdminCategoryTree,
  renameSubcategory,
} from "@/lib/subcategories-db";

function previewAllowed(request: Request) {
  return request.headers.get("x-gw-admin-preview") === "1";
}

function unauthorized() {
  return Response.json({ error: "Preview login required." }, { status: 401 });
}

export async function GET(request: Request) {
  if (!previewAllowed(request)) return unauthorized();
  try {
    return Response.json({ categories: await loadAdminCategoryTree() });
  } catch (error) {
    return Response.json({ error: publicDbError(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!previewAllowed(request)) return unauthorized();
  try {
    const body = (await request.json()) as { categoryId?: string; name?: string };
    const created = await createSubcategory(body.categoryId ?? "", body.name ?? "");
    return Response.json({ subcategory: created, categories: await loadAdminCategoryTree() });
  } catch (error) {
    return Response.json({ error: publicDbError(error) }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  if (!previewAllowed(request)) return unauthorized();
  try {
    const body = (await request.json()) as { categoryId?: string; id?: string; name?: string };
    const updated = await renameSubcategory(body.categoryId ?? "", body.id ?? "", body.name ?? "");
    return Response.json({ subcategory: updated, categories: await loadAdminCategoryTree() });
  } catch (error) {
    return Response.json({ error: publicDbError(error) }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  if (!previewAllowed(request)) return unauthorized();
  try {
    const body = (await request.json()) as { categoryId?: string; id?: string };
    await deleteSubcategory(body.categoryId ?? "", body.id ?? "");
    return Response.json({ categories: await loadAdminCategoryTree() });
  } catch (error) {
    return Response.json({ error: publicDbError(error) }, { status: 400 });
  }
}
