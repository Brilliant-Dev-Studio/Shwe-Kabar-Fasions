import { publicDbError } from "@/lib/db";
import { saveCustomerProfile } from "@/lib/customers-db";
import { readCustomerSession } from "@/lib/customer-session";

export async function PUT(request: Request) {
  try {
    const customer = await readCustomerSession();
    if (!customer) return Response.json({ error: "Sign in required." }, { status: 401 });
    const body = (await request.json()) as { name?: string; phone?: string; address?: string };
    const next = await saveCustomerProfile(customer.id, {
      name: body.name ?? customer.name,
      phone: body.phone ?? "",
      address: body.address ?? "",
    });
    if (!next) return Response.json({ error: "Could not save account details." }, { status: 400 });
    return Response.json({ customer: next });
  } catch (error) {
    return Response.json({ error: publicDbError(error) }, { status: 400 });
  }
}
