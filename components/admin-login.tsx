"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState, useSyncExternalStore } from "react";
import {
  getPreviewAdminServerSnapshot,
  isPreviewAdminSignedIn,
  PREVIEW_ADMIN_PASSWORD,
  PREVIEW_ADMIN_USER,
  signInPreviewAdmin,
  subscribePreviewAdmin,
} from "@/lib/admin-auth";

export function AdminLogin() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const signedIn = useSyncExternalStore(
    subscribePreviewAdmin,
    isPreviewAdminSignedIn,
    getPreviewAdminServerSnapshot,
  );

  useEffect(() => {
    if (signedIn) router.replace("/admin");
  }, [router, signedIn]);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!signInPreviewAdmin(username, password)) {
      setError("Those preview credentials do not match.");
      return;
    }
    router.replace("/admin");
  };

  return (
    <main id="main" className="grid min-h-svh bg-[#f4f6f8] text-ink lg:grid-cols-[1.05fr_0.95fr]">
      <section className="hidden flex-col justify-between bg-ink px-10 py-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <Image src="/logo-mark.png" alt="" width={545} height={303} sizes="80px" className="h-11 w-auto" />
          <div>
            <p className="text-sm font-medium text-white/70">Golden World</p>
            <p className="text-lg font-semibold">Admin portal</p>
          </div>
        </div>
        <div className="max-w-md">
          <h1 className="text-4xl font-semibold tracking-tight text-white">A clearer view of items and preview sales.</h1>
          <p className="mt-4 text-sm leading-6 text-white/70">
            Sign in to review catalog stock, sample orders, and customer totals. This local preview does not use a real backend.
          </p>
        </div>
        <p className="text-sm text-white/50">Local preview only</p>
      </section>

      <section className="grid place-items-center px-4 py-10">
        <div className="w-full max-w-md rounded-2xl border border-line bg-white p-6 shadow-[0_16px_40px_-28px_rgb(22_35_46/0.4)] sm:p-8">
          <div className="flex items-center gap-3 lg:hidden">
            <Image src="/logo-mark.png" alt="" width={545} height={303} sizes="72px" className="h-10 w-auto" />
            <div>
              <p className="text-sm font-medium text-muted">Golden World admin</p>
              <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
            </div>
          </div>
          <div className="hidden lg:block">
            <p className="text-sm font-medium text-muted">Welcome back</p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight">Sign in</h2>
          </div>

          <p className="mt-5 rounded-xl bg-sky-pale px-4 py-3 text-sm text-sky-dark">
            Preview login: username <strong>{PREVIEW_ADMIN_USER}</strong>, password <strong>{PREVIEW_ADMIN_PASSWORD}</strong>.
          </p>

          <form className="mt-6 grid gap-4" onSubmit={onSubmit}>
            <label className="grid gap-1.5 text-sm font-medium text-ink">
              Username
              <input
                name="username"
                autoComplete="username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                className="h-12 rounded-xl border border-line bg-white px-4 text-ink outline-none focus:border-sky-deep"
              />
            </label>
            <label className="grid gap-1.5 text-sm font-medium text-ink">
              Password
              <input
                name="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="h-12 rounded-xl border border-line bg-white px-4 text-ink outline-none focus:border-sky-deep"
              />
            </label>
            {error && <p className="text-sm text-brand-red">{error}</p>}
            <button type="submit" className="btn bg-sky-deep text-white hover:bg-sky-dark">
              Sign in to admin
            </button>
          </form>

          <Link href="/" className="mt-5 inline-flex text-sm font-medium text-sky-deep hover:underline">
            Back to shop
          </Link>
        </div>
      </section>
    </main>
  );
}
