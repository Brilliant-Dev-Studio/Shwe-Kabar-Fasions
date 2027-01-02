import { publicDbError } from "@/lib/db";
import { normalizeAvatar, saveCustomerAvatar } from "@/lib/customers-db";
import { readCustomerSession } from "@/lib/customer-session";

export async function PUT(request: Request) {
  try {
    const customer = await readCustomerSession();
    if (!customer) return Response.json({ error: "Sign in required." }, { status: 401 });
    const body = (await request.json()) as { avatar?: string };
    const avatar = normalizeAvatar(body.avatar ?? "");
    const next = await saveCustomerAvatar(customer.id, avatar);
    if (!next) return Response.json({ error: "Could not save that photo." }, { status: 400 });
    return Response.json({ customer: next });
  } catch (error) {
    return Response.json({ error: publicDbError(error) }, { status: 400 });
  }
}
