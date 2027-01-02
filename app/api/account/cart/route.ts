import { publicDbError } from "@/lib/db";
import { loadCustomerCart, saveCustomerCart } from "@/lib/customers-db";
import { readCustomerSession } from "@/lib/customer-session";

function asLines(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value.flatMap((line) => {
    if (!line || typeof line !== "object") return [];
    const row = line as { product?: { id?: string }; size?: string; qty?: number };
    if (!row.product?.id || !row.size || typeof row.qty !== "number" || row.qty < 1) return [];
    return [line];
  });
}

export async function GET() {
  try {
    const customer = await readCustomerSession();
    if (!customer) return Response.json({ error: "Sign in required." }, { status: 401 });
    return Response.json({ lines: asLines(await loadCustomerCart(customer.id)) });
  } catch (error) {
    return Response.json({ error: publicDbError(error) }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const customer = await readCustomerSession();
    if (!customer) return Response.json({ error: "Sign in required." }, { status: 401 });
    const body = (await request.json()) as { lines?: unknown };
    const lines = asLines(body.lines);
    await saveCustomerCart(customer.id, lines);
    return Response.json({ lines });
  } catch (error) {
    return Response.json({ error: publicDbError(error) }, { status: 400 });
  }
}
