import { cookies } from "next/headers";
import {
  CUSTOMER_SESSION_COOKIE,
  loadCustomerBySession,
  SESSION_MAX_AGE,
} from "@/lib/customers-db";

export function requestOrigin(request: Request) {
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  const proto = request.headers.get("x-forwarded-proto") || "http";
  if (host && !host.startsWith("0.0.0.0")) return `${proto}://${host}`;
  return new URL(request.url).origin.replace("://0.0.0.0", "://127.0.0.1");
}

export async function readCustomerSession() {
  const store = await cookies();
  return loadCustomerBySession(store.get(CUSTOMER_SESSION_COOKIE)?.value);
}

export async function writeCustomerSession(token: string) {
  const store = await cookies();
  store.set(CUSTOMER_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function clearCustomerSession() {
  const store = await cookies();
  store.delete(CUSTOMER_SESSION_COOKIE);
}
