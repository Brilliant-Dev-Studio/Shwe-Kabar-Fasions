import { getPool } from "@/lib/db";
import type { HeroSlide } from "@/lib/hero-types";

export type { HeroSlide };

type SlideRow = {
  id: string;
  image: string;
  badge: string;
  title: string;
  subtitle: string;
  link_url: string;
  sort_order: number;
};

function asSlide(row: SlideRow): HeroSlide {
  return {
    id: row.id,
    image: row.image,
    badge: row.badge,
    title: row.title,
    subtitle: row.subtitle,
    linkUrl: row.link_url,
    order: row.sort_order,
  };
}

export async function ensureHeroTable() {
  const pool = getPool();
  await pool.query(`
    CREATE TABLE IF NOT EXISTS hero_slides (
      id TEXT PRIMARY KEY,
      image TEXT NOT NULL,
      badge TEXT NOT NULL,
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      link_url TEXT NOT NULL,
      sort_order INTEGER NOT NULL
    )
  `);
}

export async function loadHeroSlides(): Promise<HeroSlide[]> {
  await ensureHeroTable();
  const pool = getPool();
  const result = await pool.query<SlideRow>(
    "SELECT id, image, badge, title, subtitle, link_url, sort_order FROM hero_slides ORDER BY sort_order ASC, id ASC",
  );
  return result.rows.map(asSlide);
}

export async function createHeroSlide(input: Omit<HeroSlide, "id" | "order">) {
  await ensureHeroTable();
  const pool = getPool();
  const orderResult = await pool.query<{ max: number | null }>("SELECT MAX(sort_order) AS max FROM hero_slides");
  const slide: HeroSlide = {
    ...input,
    id: `slide-${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`,
    order: (orderResult.rows[0]?.max ?? -1) + 1,
  };
  await pool.query(
    `INSERT INTO hero_slides (id, image, badge, title, subtitle, link_url, sort_order)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [slide.id, slide.image, slide.badge, slide.title, slide.subtitle, slide.linkUrl, slide.order],
  );
  return slide;
}

export async function updateHeroSlide(id: string, patch: Partial<HeroSlide>) {
  await ensureHeroTable();
  const slides = await loadHeroSlides();
  const current = slides.find((slide) => slide.id === id);
  if (!current) throw new Error("That slide was not found.");
  const next = { ...current, ...patch, id };
  const pool = getPool();
  await pool.query(
    `UPDATE hero_slides SET image = $2, badge = $3, title = $4, subtitle = $5, link_url = $6, sort_order = $7 WHERE id = $1`,
    [id, next.image, next.badge, next.title, next.subtitle, next.linkUrl, next.order],
  );
  return next;
}

export async function deleteHeroSlide(id: string) {
  await ensureHeroTable();
  const pool = getPool();
  const result = await pool.query("DELETE FROM hero_slides WHERE id = $1", [id]);
  if (!result.rowCount) throw new Error("That slide was not found.");
  const slides = await loadHeroSlides();
  for (const [index, slide] of slides.entries()) {
    await pool.query("UPDATE hero_slides SET sort_order = $2 WHERE id = $1", [slide.id, index]);
  }
}

export async function moveHeroSlide(id: string, direction: -1 | 1) {
  const slides = await loadHeroSlides();
  const index = slides.findIndex((slide) => slide.id === id);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= slides.length) return slides;
  const next = [...slides];
  [next[index], next[target]] = [next[target], next[index]];
  const pool = getPool();
  for (const [order, slide] of next.entries()) {
    await pool.query("UPDATE hero_slides SET sort_order = $2 WHERE id = $1", [slide.id, order]);
  }
  return loadHeroSlides();
}
