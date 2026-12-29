export type CategoryId =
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
  id: CategoryId;
  name: string;
  nameEn: string;
  subcategories: Subcategory[];
};

export type Product = {
  id: string;
  name: string;
  categoryId: CategoryId;
  subcategoryId: string;
  price: number;
  compareAt?: number;
  sizes: string[];
  image: string;
  bestSeller?: boolean;
  sold?: number;
};

const subs = (...names: string[]): Subcategory[] =>
  names.map((name, index) => ({ id: String(index + 1), name }));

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
    name: "ကျားကလေးဝတ်",
    nameEn: "Boys",
    subcategories: subs("ဝတ်စုံ", "တီရှပ်", "ဘောင်းဘီ", "မွေးကင်းစ"),
  },
  {
    id: "girls",
    name: "မကလေးဝတ်",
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
];

const adult = ["S", "M", "L", "XL"];
const kids = ["2Y", "4Y", "6Y", "8Y"];
const one = ["Free size"];

export const products: Product[] = [
  { id: "blue-tee", name: "Sky Cotton Tee", categoryId: "men", subcategoryId: "2", price: 16000, compareAt: 22000, sizes: adult, image: "/images/blue-tee.jpg", bestSeller: true, sold: 1840 },
  { id: "romper", name: "Linen Wrap Romper", categoryId: "women", subcategoryId: "1", price: 45000, compareAt: 58000, sizes: adult, image: "/images/romper.jpg", bestSeller: true, sold: 1320 },
  { id: "denim-shirt", name: "Denim Shirt", categoryId: "men", subcategoryId: "1", price: 38000, compareAt: 48000, sizes: adult, image: "/images/denim-shirt.jpg", bestSeller: true, sold: 1240 },
  { id: "girl-dress", name: "Girls Polka Dot Dress", categoryId: "girls", subcategoryId: "1", price: 26000, compareAt: 32000, sizes: kids, image: "/images/girl-dress.jpg", bestSeller: true, sold: 960 },
  { id: "boy-set", name: "Boys Cardigan Set", categoryId: "boys", subcategoryId: "1", price: 29000, compareAt: 36000, sizes: kids, image: "/images/boy-set.jpg" },
  { id: "red-dress", name: "Floral Midi Dress", categoryId: "women", subcategoryId: "1", price: 52000, compareAt: 65000, sizes: adult, image: "/images/red-dress.jpg" },
  { id: "jacket", name: "Light Bomber Jacket", categoryId: "men", subcategoryId: "4", price: 58000, compareAt: 72000, sizes: adult, image: "/images/jacket.jpg" },
  { id: "socks", name: "Patterned Cotton Socks", categoryId: "socks", subcategoryId: "2", price: 6500, compareAt: 9000, sizes: one, image: "/images/socks.jpg", bestSeller: true, sold: 2310 },
  { id: "white-tee", name: "Classic Cotton Tee", categoryId: "men", subcategoryId: "2", price: 15000, sizes: adult, image: "/images/white-tee.jpg", bestSeller: true, sold: 3120 },
  { id: "blouse", name: "Cropped Cotton Blouse", categoryId: "women", subcategoryId: "2", price: 28000, sizes: adult, image: "/images/blouse.jpg", bestSeller: true, sold: 1105 },
  { id: "jeans", name: "Ripped Denim Jeans", categoryId: "men", subcategoryId: "3", price: 44000, sizes: ["30", "32", "34", "36"], image: "/images/denim.jpg", bestSeller: true, sold: 1560 },
  { id: "boy-tee", name: "Boys Red Tee", categoryId: "boys", subcategoryId: "2", price: 12000, sizes: kids, image: "/images/boy-tee.jpg" },
  { id: "kids-tee", name: "Kids Basic Tee", categoryId: "girls", subcategoryId: "2", price: 11000, compareAt: 14000, sizes: kids, image: "/images/kids-tee.jpg" },
  { id: "chinos", name: "Slim Chino Trousers", categoryId: "men", subcategoryId: "3", price: 40000, sizes: ["30", "32", "34", "36"], image: "/images/chinos.jpg" },
  { id: "white-shirt", name: "Oxford White Shirt", categoryId: "men", subcategoryId: "1", price: 35000, sizes: adult, image: "/images/white-shirt.jpg" },
  { id: "skirt", name: "Pleated Mini Skirt", categoryId: "women", subcategoryId: "4", price: 24000, sizes: adult, image: "/images/skirt.jpg" },
  { id: "white-dress", name: "Off-shoulder Summer Dress", categoryId: "women", subcategoryId: "1", price: 46000, sizes: adult, image: "/images/white-dress.jpg" },
  { id: "maroon-dress", name: "Everyday Button Dress", categoryId: "women", subcategoryId: "1", price: 42000, compareAt: 50000, sizes: adult, image: "/images/maroon-dress.jpg" },
  { id: "sweatshirt", name: "Soft Crew Sweatshirt", categoryId: "women", subcategoryId: "2", price: 31000, sizes: adult, image: "/images/sweatshirt.jpg" },
  { id: "hoodie", name: "Everyday Hoodie", categoryId: "men", subcategoryId: "4", price: 36000, sizes: adult, image: "/images/hoodie.jpg" },
  { id: "shawl", name: "Knitted Shawl", categoryId: "women", subcategoryId: "5", price: 24000, compareAt: 30000, sizes: one, image: "/images/shawl.jpg" },
  { id: "toddler", name: "Baby Hooded Romper", categoryId: "girls", subcategoryId: "4", price: 22000, sizes: ["6M", "12M", "18M"], image: "/images/toddler.jpg" },
  { id: "blanket", name: "Soft Cotton Blanket", categoryId: "blanket", subcategoryId: "1", price: 32000, sizes: ["Single", "Double"], image: "/images/blanket.jpg" },
];

export const saleItems = products.filter((p) => p.compareAt);
export const bestSellers = products
  .filter((p) => p.bestSeller)
  .sort((a, b) => (b.sold ?? 0) - (a.sold ?? 0));

export function getCategory(id: CategoryId) {
  return categories.find((c) => c.id === id)!;
}

export function formatPrice(amount: number) {
  return `${amount.toLocaleString("en-US")} MMK`;
}

export function discountOf(product: Product) {
  return product.compareAt
    ? Math.round((1 - product.price / product.compareAt) * 100)
    : 0;
}
