import { previewAllowed, previewUnauthorized } from "@/lib/admin-preview-request";
import { publicDbError } from "@/lib/db";
import {
  createHeroSlide,
  deleteHeroSlide,
  loadHeroSlides,
  moveHeroSlide,
  updateHeroSlide,
  type HeroSlide,
} from "@/lib/hero-db";

export async function GET(request: Request) {
  if (!previewAllowed(request)) return previewUnauthorized();
  try {
    return Response.json({ slides: await loadHeroSlides() });
  } catch (error) {
    return Response.json({ error: publicDbError(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!previewAllowed(request)) return previewUnauthorized();
  try {
    const body = (await request.json()) as Omit<HeroSlide, "id" | "order">;
    const slide = await createHeroSlide(body);
    return Response.json({ slide, slides: await loadHeroSlides() });
  } catch (error) {
    return Response.json({ error: publicDbError(error) }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  if (!previewAllowed(request)) return previewUnauthorized();
  try {
    const body = (await request.json()) as { id?: string; direction?: -1 | 1 } & Partial<HeroSlide>;
    if (!body.id) throw new Error("Choose a slide.");
    if (body.direction === -1 || body.direction === 1) {
      return Response.json({ slides: await moveHeroSlide(body.id, body.direction) });
    }
    const { id, ...patch } = body;
    delete patch.direction;
    const slide = await updateHeroSlide(id, patch);
    return Response.json({ slide, slides: await loadHeroSlides() });
  } catch (error) {
    return Response.json({ error: publicDbError(error) }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  if (!previewAllowed(request)) return previewUnauthorized();
  try {
    const body = (await request.json()) as { id?: string };
    if (!body.id) throw new Error("Choose a slide.");
    await deleteHeroSlide(body.id);
    return Response.json({ slides: await loadHeroSlides() });
  } catch (error) {
    return Response.json({ error: publicDbError(error) }, { status: 400 });
  }
}
