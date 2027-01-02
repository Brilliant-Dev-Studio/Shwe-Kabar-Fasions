import fs from "node:fs";
import path from "node:path";
import pg from "pg";

function loadEnvLocal() {
  const file = path.join(process.cwd(), ".env.local");
  const text = fs.readFileSync(file, "utf8");
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const index = trimmed.indexOf("=");
    if (index === -1) continue;
    process.env[trimmed.slice(0, index)] = trimmed.slice(index + 1);
  }
}

function publicError(error) {
  const message = error instanceof Error ? error.message : "Database request failed";
  return message
    .replace(/postgresql:\/\/\S+/gi, "[redacted]")
    .replace(/npg_[A-Za-z0-9]+/g, "[redacted]");
}

const categories = [
  { id: "men", name: "အမျိုးသားဝတ်", nameEn: "Men", subcategories: ["ရှပ်အင်္ကျီ", "တီရှပ်", "ဘောင်းဘီ", "ဂျာကင်", "ပုဆိုး"] },
  { id: "women", name: "အမျိုးသမီးဝတ်", nameEn: "Women", subcategories: ["ဂါဝန်", "အင်္ကျီ", "ထဘီ", "စကတ်", "ပဝါ"] },
  { id: "boys", name: "ကျား ကလေးဝတ်", nameEn: "Boys", subcategories: ["ဝတ်စုံ", "တီရှပ်", "ဘောင်းဘီ", "မွေးကင်းစ"] },
  { id: "girls", name: "မ ကလေးဝတ်", nameEn: "Girls", subcategories: ["ဂါဝန်", "ဝတ်စုံ", "စကတ်", "မွေးကင်းစ"] },
  { id: "umbrella", name: "ထီး", nameEn: "Umbrellas", subcategories: ["ထီးရှည်", "ခေါက်ထီး", "ကလေးထီး"] },
  { id: "raincoat", name: "မိုးကာ", nameEn: "Raincoats", subcategories: ["လူကြီးမိုးကာ", "ကလေးမိုးကာ", "ဆိုင်ကယ်မိုးကာ"] },
  { id: "blanket", name: "စောင်", nameEn: "Blankets", subcategories: ["ချည်စောင်", "နွေးထွေးစောင်", "ကလေးစောင်"] },
  { id: "mosquito-net", name: "ခြင်ထောင်", nameEn: "Mosquito nets", subcategories: ["တစ်ယောက်အိပ်", "နှစ်ယောက်အိပ်", "ခေါက်ခြင်ထောင်"] },
  { id: "towel", name: "တဘက်", nameEn: "Towels", subcategories: ["ရေချိုးတဘက်", "မျက်နှာသုတ်တဘက်", "ကလေးတဘက်"] },
  { id: "underwear", name: "အတွင်းခံ", nameEn: "Underwear", subcategories: ["အမျိုးသား", "အမျိုးသမီး", "ကလေး"] },
  { id: "gloves", name: "လက်အိတ်", nameEn: "Gloves", subcategories: ["ချည်လက်အိတ်", "အနွေးလက်အိတ်", "အလုပ်သုံးလက်အိတ်"] },
  { id: "socks", name: "ခြေအိတ်", nameEn: "Socks", subcategories: ["အမျိုးသား", "အမျိုးသမီး", "ကလေး"] },
];

loadEnvLocal();

const connectionString = process.env.DATABASE_URL_UNPOOLED?.trim();
if (!connectionString) {
  console.error("DATABASE_URL_UNPOOLED is not set");
  process.exit(1);
}

const client = new pg.Client({ connectionString });

try {
  await client.connect();
  await client.query("BEGIN");
  await client.query(`
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      name_en TEXT NOT NULL,
      sort_order INTEGER NOT NULL,
      browse BOOLEAN NOT NULL DEFAULT TRUE
    )
  `);
  await client.query(`
    CREATE TABLE IF NOT EXISTS subcategories (
      category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
      id TEXT NOT NULL,
      name TEXT NOT NULL,
      sort_order INTEGER NOT NULL,
      PRIMARY KEY (category_id, id)
    )
  `);
  await client.query("DELETE FROM subcategories");
  await client.query("DELETE FROM categories");
  for (const [index, category] of categories.entries()) {
    await client.query(
      `INSERT INTO categories (id, name, name_en, sort_order, browse)
       VALUES ($1, $2, $3, $4, TRUE)`,
      [category.id, category.name, category.nameEn, index + 1],
    );
    for (const [subIndex, name] of category.subcategories.entries()) {
      await client.query(
        `INSERT INTO subcategories (category_id, id, name, sort_order)
         VALUES ($1, $2, $3, $4)`,
        [category.id, String(subIndex + 1), name, subIndex + 1],
      );
    }
  }
  await client.query("COMMIT");
  const categoryCount = await client.query("SELECT COUNT(*)::int AS n FROM categories");
  const subcategoryCount = await client.query("SELECT COUNT(*)::int AS n FROM subcategories");
  console.log(
    JSON.stringify({
      ok: true,
      categories: categoryCount.rows[0].n,
      subcategories: subcategoryCount.rows[0].n,
    }),
  );
} catch (error) {
  try {
    await client.query("ROLLBACK");
  } catch {
    // Ignore rollback failure after a connection error.
  }
  console.error(publicError(error));
  process.exit(1);
} finally {
  await client.end().catch(() => {});
}
