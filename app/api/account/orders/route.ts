import { publicDbError } from "@/lib/db";
import { loadCustomerOrders } from "@/lib/customer-orders";
import { readCustomerSession } from "@/lib/customer-session";

export async function GET() {
  try {
    const customer = await readCustomerSession();
    if (!customer) return Response.json({ error: "Sign in required." }, { status: 401 });
    return Response.json({ orders: await loadCustomerOrders(customer.id) });
  } catch (error) {
    return Response.json({ error: publicDbError(error) }, { status: 500 });
  }
}
