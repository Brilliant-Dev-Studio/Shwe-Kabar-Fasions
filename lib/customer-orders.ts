import {
  normalizeCustomerOrderStatus,
  orderItemImage,
  type CustomerOrder,
  type CustomerOrderItem,
  type CustomerOrderStatus,
} from "@/lib/customer-order-preview";
import { getPool } from "@/lib/db";

export type { CustomerOrder, CustomerOrderItem, CustomerOrderStatus };

export async function loadCustomerOrders(customerId: string) {
  const pool = getPool();
  const table = await pool.query<{ name: string | null }>("SELECT to_regclass('public.customer_orders') AS name");
  if (!table.rows[0]?.name) return [];
  const result = await pool.query<{
    id: string;
    placed_at: Date | string;
    status: string;
    items: unknown;
    total: number;
  }>(
    `SELECT id, placed_at, status, items, total
     FROM customer_orders
     WHERE customer_id = $1
     ORDER BY placed_at DESC`,
    [customerId],
  );
  return result.rows.flatMap((row) => {
    const items = Array.isArray(row.items) ? row.items : [];
    const parsed = items.flatMap((line) => {
      if (!line || typeof line !== "object") return [];
      const itemRow = line as { name?: string; size?: string; qty?: number; price?: number; image?: string };
      if (!itemRow.name || typeof itemRow.qty !== "number" || typeof itemRow.price !== "number") return [];
      return [
        {
          name: itemRow.name,
          size: itemRow.size ?? "",
          qty: itemRow.qty,
          price: itemRow.price,
          image: orderItemImage({ name: itemRow.name, image: itemRow.image }),
        },
      ];
    });
    if (!row.id || parsed.length === 0) return [];
    return [
      {
        id: row.id,
        placedAt: new Date(row.placed_at).toISOString(),
        status: normalizeCustomerOrderStatus(row.status),
        items: parsed,
        total: Number(row.total) || parsed.reduce((sum, line) => sum + line.price * line.qty, 0),
      },
    ];
  });
}
