import { publicDbError } from "@/lib/db";
import { createCustomerSession, createPasswordCustomer } from "@/lib/customers-db";
import { writeCustomerSession } from "@/lib/customer-session";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { name?: string; email?: string; password?: string };
    const customer = await createPasswordCustomer(body.name ?? "", body.email ?? "", body.password ?? "");
    await writeCustomerSession(await createCustomerSession(customer.id));
    return Response.json({ customer });
  } catch (error) {
    return Response.json({ error: publicDbError(error) }, { status: 400 });
  }
}
