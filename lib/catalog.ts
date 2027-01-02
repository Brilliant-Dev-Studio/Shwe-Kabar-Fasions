export type CategoryId =
  | "adult"
  | "men"
  | "women"
  | "boys"
  | "girls"
  | "umbrella"
  | "raincoat"
  | "blanket"
  | "mosquito-net"
  | "towel"
  | "underwear"
  | "gloves"
  | "socks";

export type Subcategory = { id: string; name: string };

export type Category = {
  id: string;
  name: string;
  nameEn: string;
  /** Filled locally for now. A backend can replace this array later. */
  subcategories: Subcategory[];
};

export type ProductColor = { name: string; value: string };

export type Product = {
  id: string;
  name: string;
  nameMy: string;
  categoryId: string;
  subcategoryId: string;
  price: number;
  compareAt?: number;
  sizes: string[];
  image: string;
  images: string[];
  sizeImages: Record<string, string[]>;
  description: string;
  material: string;
  care: string;
  sku: string;
  stock: number;
  colors: ProductColor[];
  bestSeller?: boolean;
  sold?: number;
};

const subs = (...names: string[]): Subcategory[] =>
  names.map((name, index) => ({ id: String(index + 1), name }));

export const clothingLines: CategoryId[] = [
  "men",
  "women",
  "boys",
  "girls",
  "adult",
];

export const browseCategoryIds: CategoryId[] = [
  "men",
  "women",
  "boys",
  "girls",
  "umbrella",
  "raincoat",
  "blanket",
  "mosquito-net",
  "towel",
  "underwear",
  "gloves",
  "socks",
];

export const categories: Category[] = [
  {
    id: "men",
    name: "အမျိုးသားဝတ်",
    nameEn: "Men",
    subcategories: subs("ရှပ်အင်္ကျီ", "တီရှပ်", "ဘောင်းဘီ", "ဂျာကင်", "ပုဆိုး"),
  },
  {
    id: "women",
    name: "အမျိုးသမီးဝတ်",
    nameEn: "Women",
    subcategories: subs("ဂါဝန်", "အင်္ကျီ", "ထဘီ", "စကတ်", "ပဝါ"),
  },
  {
    id: "boys",
    name: "ကျား ကလေးဝတ်",
    nameEn: "Boys",
    subcategories: subs("ဝတ်စုံ", "တီရှပ်", "ဘောင်းဘီ", "မွေးကင်းစ"),
  },
  {
    id: "girls",
    name: "မ ကလေးဝတ်",
    nameEn: "Girls",
    subcategories: subs("ဂါဝန်", "ဝတ်စုံ", "စကတ်", "မွေးကင်းစ"),
  },
  {
    id: "umbrella",
    name: "ထီး",
    nameEn: "Umbrellas",
    subcategories: subs("ထီးရှည်", "ခေါက်ထီး", "ကလေးထီး"),
  },
  {
    id: "raincoat",
    name: "မိုးကာ",
    nameEn: "Raincoats",
    subcategories: subs("လူကြီးမိုးကာ", "ကလေးမိုးကာ", "ဆိုင်ကယ်မိုးကာ"),
  },
  {
    id: "blanket",
    name: "စောင်",
    nameEn: "Blankets",
    subcategories: subs("ချည်စောင်", "နွေးထွေးစောင်", "ကလေးစောင်"),
  },
  {
    id: "mosquito-net",
    name: "ခြင်ထောင်",
    nameEn: "Mosquito nets",
    subcategories: subs("တစ်ယောက်အိပ်", "နှစ်ယောက်အိပ်", "ခေါက်ခြင်ထောင်"),
  },
  {
    id: "towel",
    name: "တဘက်",
    nameEn: "Towels",
    subcategories: subs("ရေချိုးတဘက်", "မျက်နှာသုတ်တဘက်", "ကလေးတဘက်"),
  },
  {
    id: "underwear",
    name: "အတွင်းခံ",
    nameEn: "Underwear",
    subcategories: subs("အမျိုးသား", "အမျိုးသမီး", "ကလေး"),
  },
  {
    id: "gloves",
    name: "လက်အိတ်",
    nameEn: "Gloves",
    subcategories: subs("ချည်လက်အိတ်", "အနွေးလက်အိတ်", "အလုပ်သုံးလက်အိတ်"),
  },
  {
    id: "socks",
    name: "ခြေအိတ်",
    nameEn: "Socks",
    subcategories: subs("အမျိုးသား", "အမျိုးသမီး", "ကလေး"),
  },
  {
    id: "adult",
    name: "လူကြီးဝတ်",
    nameEn: "Adult",
    subcategories: subs("ရှပ်အင်္ကျီ", "တီရှပ်", "ဘောင်းဘီ", "လုံချည်", "အပေါ်ထပ်"),
  },
];

export const browseCategories: Category[] = browseCategoryIds.map(
  (id) => categories.find((category) => category.id === id)!,
);

const adult = ["S", "M", "L", "XL"];
const kids = ["2Y", "4Y", "6Y", "8Y"];
const one = ["Free size"];

const catalogProducts: Array<
  Omit<Product, "images" | "sizeImages" | "material" | "care" | "sku" | "stock" | "colors">
> = [
  {
    id: "adult-oxford",
    name: "Adult Oxford Shirt",
    nameMy: "လူကြီး အောက်စဖို့ရှပ်",
    categoryId: "adult",
    subcategoryId: "1",
    price: 36000,
    compareAt: 44000,
    sizes: adult,
    image: "/images/white-shirt.jpg",
    description: "A crisp everyday shirt for workdays and family visits.",
    bestSeller: true,
    sold: 980,
  },
  {
    id: "adult-tee",
    name: "Adult Everyday Tee",
    nameMy: "လူကြီး နေ့စဉ်တီရှပ်",
    categoryId: "adult",
    subcategoryId: "2",
    price: 17000,
    sizes: adult,
    image: "/images/white-tee.jpg",
    description: "Soft cotton tee cut for easy daily wear.",
    bestSeller: true,
    sold: 1410,
  },
  {
    id: "adult-trousers",
    name: "Adult Straight Trousers",
    nameMy: "လူကြီး ဘောင်းဘီရှည်",
    categoryId: "adult",
    subcategoryId: "3",
    price: 39000,
    sizes: ["30", "32", "34", "36"],
    image: "/images/chinos.jpg",
    description: "Straight-leg trousers that sit comfortably through the day.",
    bestSeller: true,
    sold: 910,
  },
  {
    id: "adult-longyi",
    name: "Adult Cotton Longyi",
    nameMy: "လူကြီး ချည်လုံချည်",
    categoryId: "adult",
    subcategoryId: "4",
    price: 28000,
    compareAt: 34000,
    sizes: one,
    image: "/images/skirt.jpg",
    description: "A breathable wrap for home, market, and evening walks.",
    bestSeller: true,
    sold: 870,
  },
  {
    id: "adult-hoodie",
    name: "Adult Soft Hoodie",
    nameMy: "လူကြီး ဟူဒီ",
    categoryId: "adult",
    subcategoryId: "5",
    price: 42000,
    compareAt: 52000,
    sizes: adult,
    image: "/images/hoodie.jpg",
    description: "A light hoodie for cool Yangon mornings.",
    bestSeller: true,
    sold: 840,
  },
  {
    id: "blue-tee",
    name: "Sky Cotton Tee",
    nameMy: "ကောင်းကင်ပြာ ချည်တီရှပ်",
    categoryId: "men",
    subcategoryId: "2",
    price: 16000,
    compareAt: 22000,
    sizes: adult,
    image: "/images/blue-tee.jpg",
    description: "A bright cotton tee for weekend errands.",
    bestSeller: true,
    sold: 1840,
  },
  {
    id: "romper",
    name: "Linen Wrap Romper",
    nameMy: "လီနင် ရမ်းပါ",
    categoryId: "women",
    subcategoryId: "1",
    price: 45000,
    compareAt: 58000,
    sizes: adult,
    image: "/images/romper.jpg",
    description: "A linen wrap romper with an easy waist tie.",
    bestSeller: true,
    sold: 1320,
  },
  {
    id: "denim-shirt",
    name: "Denim Shirt",
    nameMy: "ဂျင်းရှပ်အင်္ကျီ",
    categoryId: "men",
    subcategoryId: "1",
    price: 38000,
    compareAt: 48000,
    sizes: adult,
    image: "/images/denim-shirt.jpg",
    description: "A washed denim shirt that layers over a tee.",
    bestSeller: true,
    sold: 1240,
  },
  {
    id: "girl-dress",
    name: "Girls Polka Dot Dress",
    nameMy: "ကလေးမ အစက်ဂါဝန်",
    categoryId: "girls",
    subcategoryId: "1",
    price: 26000,
    compareAt: 32000,
    sizes: kids,
    image: "/images/girl-dress.jpg",
    description: "A playful dress for school events and family photos.",
    bestSeller: true,
    sold: 960,
  },
  {
    id: "boy-set",
    name: "Boys Cardigan Set",
    nameMy: "ကလေးကျား ကာဒီဂန်ဝတ်စုံ",
    categoryId: "boys",
    subcategoryId: "1",
    price: 29000,
    compareAt: 36000,
    sizes: kids,
    image: "/images/boy-set.jpg",
    description: "A cardigan set that stays neat through the day.",
    bestSeller: true,
    sold: 890,
  },
  {
    id: "red-dress",
    name: "Floral Midi Dress",
    nameMy: "ပန်းပွင့် မီဒီဂါဝန်",
    categoryId: "women",
    subcategoryId: "1",
    price: 52000,
    compareAt: 65000,
    sizes: adult,
    image: "/images/red-dress.jpg",
    description: "A floral midi dress for outings and celebrations.",
    bestSeller: true,
    sold: 860,
  },
  {
    id: "jacket",
    name: "Light Bomber Jacket",
    nameMy: "ပေါ့ပါးသော ဂျာကင်",
    categoryId: "men",
    subcategoryId: "4",
    price: 58000,
    compareAt: 72000,
    sizes: adult,
    image: "/images/jacket.jpg",
    description: "A light bomber for cooler evenings.",
    bestSeller: true,
    sold: 790,
  },
  {
    id: "socks",
    name: "Patterned Cotton Socks",
    nameMy: "ပုံစံပါ ချည်ခြေအိတ်",
    categoryId: "socks",
    subcategoryId: "2",
    price: 6500,
    compareAt: 9000,
    sizes: one,
    image: "/images/socks.jpg",
    description: "Patterned cotton socks sold as an easy add-on.",
    bestSeller: true,
    sold: 2310,
  },
  {
    id: "white-tee",
    name: "Classic Cotton Tee",
    nameMy: "ဂန္ထဝင် ချည်တီရှပ်",
    categoryId: "men",
    subcategoryId: "2",
    price: 15000,
    sizes: adult,
    image: "/images/white-tee.jpg",
    description: "A classic white tee that pairs with jeans or longyi.",
    bestSeller: true,
    sold: 3120,
  },
  {
    id: "blouse",
    name: "Cropped Cotton Blouse",
    nameMy: "ချည် အင်္ကျီတို",
    categoryId: "women",
    subcategoryId: "2",
    price: 28000,
    sizes: adult,
    image: "/images/blouse.jpg",
    description: "A cropped cotton blouse for warm afternoons.",
    bestSeller: true,
    sold: 1105,
  },
  {
    id: "jeans",
    name: "Ripped Denim Jeans",
    nameMy: "စုတ်ပြဲ ဂျင်းဘောင်းဘီ",
    categoryId: "men",
    subcategoryId: "3",
    price: 44000,
    sizes: ["30", "32", "34", "36"],
    image: "/images/denim.jpg",
    description: "Ripped denim jeans with a relaxed street fit.",
    bestSeller: true,
    sold: 1560,
  },
  {
    id: "boy-tee",
    name: "Boys Red Tee",
    nameMy: "ကလေးကျား အနီတီရှပ်",
    categoryId: "boys",
    subcategoryId: "2",
    price: 12000,
    sizes: kids,
    image: "/images/boy-tee.jpg",
    description: "A bright red tee for play and school days.",
  },
  {
    id: "kids-tee",
    name: "Kids Basic Tee",
    nameMy: "ကလေး အခြေခံတီရှပ်",
    categoryId: "girls",
    subcategoryId: "2",
    price: 11000,
    compareAt: 14000,
    sizes: kids,
    image: "/images/kids-tee.jpg",
    description: "A simple tee that washes well and wears often.",
  },
  {
    id: "chinos",
    name: "Slim Chino Trousers",
    nameMy: "ချီနို ဘောင်းဘီ",
    categoryId: "men",
    subcategoryId: "3",
    price: 40000,
    sizes: ["30", "32", "34", "36"],
    image: "/images/chinos.jpg",
    description: "Slim chinos for office days and dinners.",
  },
  {
    id: "white-shirt",
    name: "Oxford White Shirt",
    nameMy: "အဖြူရောင် အောက်စဖို့ရှပ်",
    categoryId: "men",
    subcategoryId: "1",
    price: 35000,
    sizes: adult,
    image: "/images/white-shirt.jpg",
    description: "A white Oxford shirt with a clean collar.",
  },
  {
    id: "skirt",
    name: "Pleated Mini Skirt",
    nameMy: "အတွန့် စကတ်တို",
    categoryId: "women",
    subcategoryId: "4",
    price: 24000,
    sizes: adult,
    image: "/images/skirt.jpg",
    description: "A pleated mini skirt that moves easily.",
  },
  {
    id: "white-dress",
    name: "Off-shoulder Summer Dress",
    nameMy: "ပခုံးလွတ် နွေဂါဝန်",
    categoryId: "women",
    subcategoryId: "1",
    price: 46000,
    sizes: adult,
    image: "/images/white-dress.jpg",
    description: "An off-shoulder dress for summer gatherings.",
  },
  {
    id: "maroon-dress",
    name: "Everyday Button Dress",
    nameMy: "နေ့စဉ် ကြယ်သီးဂါဝန်",
    categoryId: "women",
    subcategoryId: "1",
    price: 42000,
    compareAt: 50000,
    sizes: adult,
    image: "/images/maroon-dress.jpg",
    description: "A button-front dress for work and weekends.",
  },
  {
    id: "sweatshirt",
    name: "Soft Crew Sweatshirt",
    nameMy: "ပျော့ပျောင်း ဆွယ်တာ",
    categoryId: "women",
    subcategoryId: "2",
    price: 31000,
    sizes: adult,
    image: "/images/sweatshirt.jpg",
    description: "A soft crew sweatshirt for cooler rooms.",
  },
  {
    id: "hoodie",
    name: "Everyday Hoodie",
    nameMy: "နေ့စဉ် ဟူဒီ",
    categoryId: "men",
    subcategoryId: "4",
    price: 36000,
    sizes: adult,
    image: "/images/hoodie.jpg",
    description: "An everyday hoodie with a roomy hood.",
  },
  {
    id: "shawl",
    name: "Knitted Shawl",
    nameMy: "ထိုးပဝါ",
    categoryId: "women",
    subcategoryId: "5",
    price: 24000,
    compareAt: 30000,
    sizes: one,
    image: "/images/shawl.jpg",
    description: "A knitted shawl for air-conditioned shops and travel.",
  },
  {
    id: "toddler",
    name: "Baby Hooded Romper",
    nameMy: "ကလေး ဦးထုပ်ပါ ရမ်းပါ",
    categoryId: "girls",
    subcategoryId: "4",
    price: 22000,
    sizes: ["6M", "12M", "18M"],
    image: "/images/toddler.jpg",
    description: "A hooded romper for babies and first walks.",
  },
  {
    id: "blanket",
    name: "Soft Cotton Blanket",
    nameMy: "ပျော့ပျောင်း ချည်စောင်",
    categoryId: "blanket",
    subcategoryId: "1",
    price: 32000,
    sizes: ["Single", "Double"],
    image: "/images/blanket.jpg",
    description: "A cotton blanket for beds and travel.",
  },
];

function sizeSlug(size: string) {
  return size.toLowerCase().replace(/\s+/g, "-");
}

const materials: Partial<Record<CategoryId, string>> = {
  adult: "Cotton blend",
  men: "Cotton",
  women: "Cotton",
  boys: "Cotton",
  girls: "Cotton",
  socks: "Cotton blend",
  blanket: "Cotton",
};

const colorSets: Partial<Record<CategoryId, ProductColor[]>> = {
  adult: [
    { name: "White", value: "#f7f4ee" },
    { name: "Navy", value: "#1f3b57" },
    { name: "Black", value: "#1a1a1a" },
  ],
  men: [
    { name: "White", value: "#f7f4ee" },
    { name: "Sky", value: "#7eb6d9" },
    { name: "Indigo", value: "#2c4a6e" },
  ],
  women: [
    { name: "Olive", value: "#5c6344" },
    { name: "Ivory", value: "#f3ead8" },
    { name: "Maroon", value: "#7a2430" },
  ],
  boys: [
    { name: "Blue", value: "#3d6f99" },
    { name: "Red", value: "#c43333" },
  ],
  girls: [
    { name: "Pink", value: "#e7a0b0" },
    { name: "Cream", value: "#f4ead6" },
  ],
};

function enrichProduct(
  product: Omit<Product, "images" | "sizeImages" | "material" | "care" | "sku" | "stock" | "colors">,
): Product {
  const extras = catalogProducts
    .filter((item) => item.categoryId === product.categoryId && item.id !== product.id)
    .slice(0, 2)
    .map((_, index) => `/images/gallery/${product.id}-view-${index + 3}.jpg`);
  const fallbackViews = extras.length
    ? extras
    : [`/images/gallery/${product.id}-view-3.jpg`, `/images/gallery/${product.id}-view-4.jpg`];
  const sizeImages = Object.fromEntries(
    product.sizes.map((size) => [
      size,
      [
        `/images/gallery/${product.id}-${sizeSlug(size)}-1.jpg`,
        `/images/gallery/${product.id}-${sizeSlug(size)}-2.jpg`,
        ...fallbackViews,
      ],
    ]),
  );
  const material =
    product.id === "romper"
      ? "Linen"
      : product.id === "jeans" || product.id === "denim-shirt"
        ? "Denim"
        : (materials[product.categoryId as CategoryId] ?? "Cotton");
  return {
    ...product,
    description: `${product.description} Cut for everyday wear in Yangon weather, with a comfortable fit and easy movement.`,
    images: sizeImages[product.sizes[0]],
    sizeImages,
    material,
    care: "Machine wash cold, gentle cycle. Do not bleach. Line dry in shade. Warm iron if needed.",
    sku: `GW-${product.id.toUpperCase()}`,
    stock: 6 + ((product.sold ?? 40) % 11),
    colors: colorSets[product.categoryId as CategoryId] ?? [],
  };
}

export const products: Product[] = catalogProducts.map(enrichProduct);

export function galleryFor(product: Product, size: string) {
  return product.sizeImages[size] ?? product.images ?? [product.image];
}

export function relatedProducts(product: Product, limit = 4) {
  return products
    .filter((item) => item.categoryId === product.categoryId && item.id !== product.id)
    .slice(0, limit);
}

export function stockFor(product: Product, size: string) {
  if (product.stock <= 0) return 0;
  const index = Math.max(0, product.sizes.indexOf(size));
  return Math.max(0, product.stock - index);
}

export const saleItems = products.filter((p) => p.compareAt);
export const bestSellers = products
  .filter((p) => p.bestSeller)
  .sort((a, b) => (b.sold ?? 0) - (a.sold ?? 0));

export function getCategory(id: string) {
  return categories.find((c) => c.id === id);
}

export function getProduct(id: string) {
  return products.find((p) => p.id === id);
}

export function productsInCategory(categoryId: string, subcategoryId?: string) {
  return products.filter(
    (p) =>
      p.categoryId === categoryId &&
      (!subcategoryId || p.subcategoryId === subcategoryId),
  );
}

export function searchProducts(query: string) {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];
  return products.filter((p) => {
    const category = getCategory(p.categoryId);
    const sub =
      category?.subcategories.find((s) => s.id === p.subcategoryId)?.name ?? "";
    return [p.name, p.nameMy, category?.name, category?.nameEn, sub]
      .filter(Boolean)
      .some((text) => text!.toLowerCase().includes(needle));
  });
}

export function formatPrice(amount: number) {
  return `${amount.toLocaleString("en-US")} MMK`;
}

export function discountOf(product: Product) {
  return product.compareAt
    ? Math.round((1 - product.price / product.compareAt) * 100)
    : 0;
}
