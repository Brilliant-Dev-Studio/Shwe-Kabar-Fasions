import { cookies } from "next/headers";
import { CUSTOMER_SESSION_COOKIE, deleteCustomerSession } from "@/lib/customers-db";
import { clearCustomerSession } from "@/lib/customer-session";

export async function POST() {
  const store = await cookies();
  await deleteCustomerSession(store.get(CUSTOMER_SESSION_COOKIE)?.value);
  await clearCustomerSession();
  return Response.json({ ok: true });
}
