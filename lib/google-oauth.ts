import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  createCustomerSession,
  GOOGLE_STATE_COOKIE,
  googleAuthConfigured,
  upsertGoogleCustomer,
} from "@/lib/customers-db";
import { googleRedirectUri, requestOrigin, writeCustomerSession } from "@/lib/customer-session";

export async function finishGoogleLogin(request: Request) {
  const url = new URL(request.url);
  const origin = requestOrigin(request);
  if (!googleAuthConfigured()) {
    return NextResponse.redirect(new URL("/login?google=missing", origin));
  }
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const store = await cookies();
  const expected = store.get(GOOGLE_STATE_COOKIE)?.value;
  store.delete(GOOGLE_STATE_COOKIE);
  if (!code || !state || !expected || state !== expected) {
    return NextResponse.redirect(new URL("/login?google=failed", origin));
  }
  try {
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID!.trim(),
        client_secret: process.env.GOOGLE_CLIENT_SECRET!.trim(),
        redirect_uri: googleRedirectUri(request),
        grant_type: "authorization_code",
      }),
    });
    const tokenBody = (await tokenResponse.json()) as { access_token?: string };
    if (!tokenResponse.ok || !tokenBody.access_token) {
      return NextResponse.redirect(new URL("/login?google=failed", origin));
    }
    const profileResponse = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${tokenBody.access_token}` },
    });
    const profile = (await profileResponse.json()) as { id?: string; email?: string; name?: string; picture?: string };
    if (!profileResponse.ok || !profile.id || !profile.email) {
      return NextResponse.redirect(new URL("/login?google=failed", origin));
    }
    const customer = await upsertGoogleCustomer({
      googleId: profile.id,
      email: profile.email,
      name: profile.name ?? "",
      picture: profile.picture,
    });
    await writeCustomerSession(await createCustomerSession(customer.id));
    return NextResponse.redirect(new URL("/account", origin));
  } catch {
    return NextResponse.redirect(new URL("/login?google=failed", origin));
  }
}
