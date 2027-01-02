import { categories, getProduct, products, type Product } from "@/lib/catalog";

export type PreviewOrderStatus = "Paid" | "Packing" | "Delivered";

export type PreviewOrderLine = {
  product: Product;
  qty: number;
  size: string;
};

export type PreviewOrder = {
  id: string;
  placedAt: string;
  customer: string;
  status: PreviewOrderStatus;
  lines: PreviewOrderLine[];
  total: number;
};

const previewSeeds: Array<{
  id: string;
  placedAt: string;
  customer: string;
  status: PreviewOrderStatus;
  items: Array<{ productId: string; qty: number; sizeIndex?: number }>;
}> = [
  {
    id: "GW-P1008",
    placedAt: "2027-01-02T11:40:00+06:30",
    customer: "Preview customer A",
    status: "Packing",
    items: [
      { productId: "adult-tee", qty: 2 },
      { productId: "socks", qty: 3, sizeIndex: 0 },
    ],
  },
  {
    id: "GW-P1007",
    placedAt: "2027-01-02T09:15:00+06:30",
    customer: "Preview customer B",
    status: "Paid",
    items: [{ productId: "romper", qty: 1, sizeIndex: 1 }],
  },
  {
    id: "GW-P1006",
    placedAt: "2027-01-01T18:05:00+06:30",
    customer: "Preview customer C",
    status: "Delivered",
    items: [
      { productId: "denim-shirt", qty: 1 },
      { productId: "jeans", qty: 1, sizeIndex: 2 },
    ],
  },
  {
    id: "GW-P1005",
    placedAt: "2027-01-01T14:22:00+06:30",
    customer: "Preview customer D",
    status: "Delivered",
    items: [
      { productId: "girl-dress", qty: 1 },
      { productId: "boy-set", qty: 1 },
    ],
  },
  {
    id: "GW-P1004",
    placedAt: "2026-12-31T16:48:00+06:30",
    customer: "Preview customer E",
    status: "Delivered",
    items: [{ productId: "red-dress", qty: 1, sizeIndex: 1 }],
  },
  {
    id: "GW-P1003",
    placedAt: "2026-12-31T10:10:00+06:30",
    customer: "Preview customer F",
    status: "Delivered",
    items: [
      { productId: "jacket", qty: 1 },
      { productId: "white-tee", qty: 2 },
    ],
  },
  {
    id: "GW-P1002",
    placedAt: "2026-12-30T19:30:00+06:30",
    customer: "Preview customer G",
    status: "Delivered",
    items: [{ productId: "blanket", qty: 1, sizeIndex: 0 }],
  },
  {
    id: "GW-P1001",
    placedAt: "2026-12-30T12:05:00+06:30",
    customer: "Preview customer H",
    status: "Delivered",
    items: [
      { productId: "adult-oxford", qty: 1 },
      { productId: "chinos", qty: 1, sizeIndex: 1 },
    ],
  },
];

function lineFor(productId: string, qty: number, sizeIndex = 0): PreviewOrderLine {
  const product = getProduct(productId);
  if (!product) {
    throw new Error(`Preview order references missing catalog item: ${productId}`);
  }
  return {
    product,
    qty,
    size: product.sizes[Math.min(sizeIndex, product.sizes.length - 1)] ?? product.sizes[0],
  };
}

export const previewOrders: PreviewOrder[] = previewSeeds.map((seed) => {
  const lines = seed.items.map((item) => lineFor(item.productId, item.qty, item.sizeIndex));
  return {
    id: seed.id,
    placedAt: seed.placedAt,
    customer: seed.customer,
    status: seed.status,
    lines,
    total: lines.reduce((sum, line) => sum + line.product.price * line.qty, 0),
  };
});

export function availabilityLabel(stock: number) {
  if (stock <= 0) return "Out of stock";
  if (stock <= 8) return "Low stock";
  return "In stock";
}

export function previewCustomers() {
  const customers = new Map<
    string,
    { name: string; orders: number; spent: number; lastOrderAt: string }
  >();
  for (const order of previewOrders) {
    const current = customers.get(order.customer);
    if (!current) {
      customers.set(order.customer, {
        name: order.customer,
        orders: 1,
        spent: order.total,
        lastOrderAt: order.placedAt,
      });
      continue;
    }
    current.orders += 1;
    current.spent += order.total;
    if (order.placedAt > current.lastOrderAt) current.lastOrderAt = order.placedAt;
  }
  return [...customers.values()].sort((a, b) => b.spent - a.spent);
}

export function salesByDay() {
  const days = new Map<string, { label: string; revenue: number; orders: number }>();
  for (const order of [...previewOrders].reverse()) {
    const date = new Date(order.placedAt);
    const key = date.toLocaleDateString("en-CA", { timeZone: "Asia/Rangoon" });
    const label = date.toLocaleDateString("en-GB", {
      timeZone: "Asia/Rangoon",
      day: "2-digit",
      month: "short",
    });
    const current = days.get(key) ?? { label, revenue: 0, orders: 0 };
    current.revenue += order.total;
    current.orders += 1;
    days.set(key, current);
  }
  return [...days.values()];
}

export function itemsByCategory() {
  return categories
    .map((category) => {
      const items = products.filter((product) => product.categoryId === category.id);
      return {
        id: category.id,
        name: category.nameEn,
        count: items.length,
        stock: items.reduce((sum, product) => sum + product.stock, 0),
      };
    })
    .filter((category) => category.count > 0);
}

export function catalogSummary() {
  const itemCount = products.length;
  const totalStock = products.reduce((sum, product) => sum + product.stock, 0);
  const lowStock = products.filter((product) => product.stock <= 8).length;
  const onSale = products.filter((product) => product.compareAt).length;
  const previewRevenue = previewOrders.reduce((sum, order) => sum + order.total, 0);
  const previewUnits = previewOrders.reduce(
    (sum, order) => sum + order.lines.reduce((lineSum, line) => lineSum + line.qty, 0),
    0,
  );
  return {
    itemCount,
    totalStock,
    lowStock,
    onSale,
    previewOrders: previewOrders.length,
    previewRevenue,
    previewUnits,
  };
}
