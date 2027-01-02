import { publicDbError } from "@/lib/db";
import { googleAuthConfigured } from "@/lib/customers-db";
import { readCustomerSession } from "@/lib/customer-session";

export async function GET() {
  try {
    return Response.json({
      customer: await readCustomerSession(),
      googleReady: googleAuthConfigured(),
    });
  } catch (error) {
    return Response.json({ error: publicDbError(error), customer: null, googleReady: googleAuthConfigured() }, { status: 500 });
  }
}
