"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";
import { useCustomer } from "@/components/customer-context";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { customer, ready, googleReady, refresh } = useCustomer();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const googleNote =
    params.get("google") === "missing"
      ? "Google login is waiting for keys."
      : params.get("google") === "failed"
        ? "Google sign-in did not finish. Use email and password, or try Google again after keys are added."
        : !ready
          ? ""
          : googleReady
            ? ""
            : "Google login is waiting for keys.";

  if (!ready) {
    return (
      <main className="wrap min-h-[70svh] py-10 lg:py-14">
        <p className="text-sm text-muted">Loading sign in…</p>
      </main>
    );
  }

  if (customer) {
    return (
      <main className="wrap min-h-[70svh] py-10 lg:py-14">
        <div className="mx-auto max-w-md rounded-[28px] bg-white p-6 sm:p-8">
          <h1 className="text-3xl font-semibold text-ink">You are signed in</h1>
          <p className="mt-2 text-sm text-muted">{customer.email}</p>
          <Link href="/account" className="btn mt-6 w-full bg-sky-deep text-white">
            Go to my account
          </Link>
        </div>
      </main>
    );
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const response = await fetch(mode === "register" ? "/api/auth/register" : "/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mode === "register" ? { name, email, password } : { email, password }),
      });
      const body = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(body.error || "Could not sign in.");
      await refresh();
      router.push("/account");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not sign in.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="wrap min-h-[70svh] py-10 lg:py-14">
      <div className="mx-auto max-w-md rounded-[28px] bg-white p-6 sm:p-8">
        <p className="text-sm text-muted">Golden World</p>
        <h1 className="mt-1 text-3xl font-semibold text-ink">{mode === "login" ? "Sign in" : "Create account"}</h1>
        <p className="mt-2 text-sm text-muted">Use Google, or register with email and password.</p>

        <a
          href={googleReady ? "/api/auth/google" : "/login?google=missing"}
          className="btn mt-6 w-full border border-line bg-white text-ink"
        >
          <img src="/images/google-g.svg" alt="" width={18} height={18} className="size-[18px]" />
          Continue with Google
        </a>
        {googleNote && <p className="mt-3 text-sm text-muted">{googleNote}</p>}

        <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-wide text-muted">
          <span className="h-px flex-1 bg-line" />
          or
          <span className="h-px flex-1 bg-line" />
        </div>

        <div className="mb-5 grid grid-cols-2 rounded-full bg-surface p-1" role="tablist">
          {(["login", "register"] as const).map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={mode === item}
              onClick={() => {
                setMode(item);
                setError("");
              }}
              className={`h-10 rounded-full text-sm font-medium ${mode === item ? "bg-sky-deep text-white" : "text-sky-deep"}`}
            >
              {item === "login" ? "Sign in" : "Register"}
            </button>
          ))}
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          {mode === "register" && (
            <label className="block text-sm text-ink">
              Name
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
                autoComplete="name"
                placeholder="Your name"
                className="mt-1 h-12 w-full rounded-full border border-line bg-white px-4 text-ink placeholder:text-muted"
              />
            </label>
          )}
          <label className="block text-sm text-ink">
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              autoComplete="email"
              placeholder="Email address"
              className="mt-1 h-12 w-full rounded-full border border-line bg-white px-4 text-ink placeholder:text-muted"
            />
          </label>
          <label className="block text-sm text-ink">
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              minLength={mode === "register" ? 8 : 1}
              autoComplete={mode === "register" ? "new-password" : "current-password"}
              placeholder={mode === "register" ? "At least 8 characters" : "Password"}
              className="mt-1 h-12 w-full rounded-full border border-line bg-white px-4 text-ink placeholder:text-muted"
            />
          </label>
          {error && <p className="text-sm text-brand-red">{error}</p>}
          <button type="submit" disabled={pending} className="btn w-full bg-lime text-ink disabled:opacity-60">
            {pending ? "Please wait" : mode === "login" ? "Sign in" : "Create account"}
          </button>
        </form>
      </div>
    </main>
  );
}
