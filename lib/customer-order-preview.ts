import { getProduct, products } from "@/lib/catalog";

export const customerOrderStatusPath = ["Placed", "Packing", "Shipped", "Delivered"] as const;

export type CustomerOrderStatus = (typeof customerOrderStatusPath)[number];

export type CustomerOrderItem = {
  name: string;
  size: string;
  qty: number;
  price: number;
  image: string;
};

export type CustomerOrder = {
  id: string;
  placedAt: string;
  status: CustomerOrderStatus;
  items: CustomerOrderItem[];
  total: number;
};

export function normalizeCustomerOrderStatus(status: string): CustomerOrderStatus {
  const value = status.trim();
  if (value === "Packing" || value === "Shipped" || value === "Delivered" || value === "Placed") return value;
  return "Placed";
}

export function orderItemImage(item: { name: string; image?: string }) {
  if (item.image) return item.image;
  return products.find((product) => product.name === item.name)?.image ?? "";
}

function item(productId: string, qty: number, sizeIndex = 0): CustomerOrderItem {
  const product = getProduct(productId);
  if (!product) throw new Error(`Preview order references missing catalog item: ${productId}`);
  return {
    name: product.name,
    size: product.sizes[Math.min(sizeIndex, product.sizes.length - 1)] ?? product.sizes[0],
    qty,
    price: product.price,
    image: product.image,
  };
}

function order(id: string, placedAt: string, status: CustomerOrderStatus, items: CustomerOrderItem[]): CustomerOrder {
  return {
    id,
    placedAt,
    status,
    items,
    total: items.reduce((sum, line) => sum + line.price * line.qty, 0),
  };
}

export const previewCustomerOrders: CustomerOrder[] = [
  order("GW-1003", "2027-01-02T11:40:00+06:30", "Packing", [item("white-tee", 2), item("adult-tee", 1)]),
  order("GW-1002", "2027-01-01T16:15:00+06:30", "Shipped", [item("romper", 1, 1)]),
  order("GW-1001", "2026-12-30T12:05:00+06:30", "Delivered", [item("blanket", 1, 1)]),
];
