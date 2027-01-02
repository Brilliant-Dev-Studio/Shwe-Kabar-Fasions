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

const fieldClass =
  "w-full rounded-md border border-line py-2.5 pl-10 pr-3 text-sm text-ink outline-none transition-all focus:border-sky-deep focus:ring-4 focus:ring-sky-deep/10";

export function AdminLogin() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
    <div className="grid min-h-svh bg-white text-ink lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-ink lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="absolute inset-0 bg-linear-to-br from-sky-deep/70 via-sky-dark/50 to-black/90" />
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
            backgroundSize: "24px 24px",
          }}
        />
        <div className="relative flex items-center gap-3">
          <Image src="/logo-mark.png" alt="" width={545} height={303} sizes="96px" className="h-12 w-auto" />
          <span className="text-lg font-semibold text-white">Golden World</span>
        </div>
        <div className="relative">
          <p className="text-3xl leading-snug font-semibold text-white">
            Manage items, preview sales, and customers in one place.
          </p>
          <p className="mt-3 text-sm text-white/60">Golden World Admin Console</p>
        </div>
      </div>

      <div className="flex items-center justify-center px-4 py-16 sm:px-6">
        <div className="w-full max-w-sm">
          <Image src="/logo-mark.png" alt="Golden World" width={545} height={303} sizes="96px" className="h-10 w-auto lg:hidden" />
          <h1 className="mt-6 text-2xl font-semibold text-ink lg:mt-0">Welcome back</h1>
          <p className="mt-1 text-sm text-muted">Sign in to the admin console.</p>
          <p className="mt-4 rounded-md bg-sky-pale px-3 py-2 text-sm text-sky-dark">
            Preview login: username <strong>{PREVIEW_ADMIN_USER}</strong>, password <strong>{PREVIEW_ADMIN_PASSWORD}</strong>.
          </p>

          <form onSubmit={onSubmit} className="mt-8 space-y-4">
            <div className="relative">
              <svg
                aria-hidden
                viewBox="0 0 24 24"
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
              >
                <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9a7 7 0 0 1 14 0" />
              </svg>
              <input
                name="username"
                autoComplete="username"
                required
                placeholder="Username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                className={fieldClass}
              />
            </div>

            <div className="relative">
              <svg
                aria-hidden
                viewBox="0 0 24 24"
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
              >
                <rect x="5" y="11" width="14" height="9" rx="2" />
                <path d="M8 11V7a4 4 0 0 1 8 0v4" />
              </svg>
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                placeholder="Password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className={`${fieldClass} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-muted hover:text-ink"
              >
                {showPassword ? (
                  <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.8}>
                    <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-10-8-10-8a18.4 18.4 0 0 1 5.06-5.94M9.9 4.24A10.94 10.94 0 0 1 12 4c7 0 10 8 10 8a18.5 18.5 0 0 1-2.16 3.19M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                    <path d="m1 1 22 22" />
                  </svg>
                ) : (
                  <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.8}>
                    <path d="M2 12s3-8 10-8 10 8 10 8-3 8-10 8-10-8-10-8Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>

            {error ? <p className="text-sm text-brand-red">{error}</p> : null}

            <button
              type="submit"
              className="w-full rounded-md bg-sky-deep py-3 text-xs font-semibold tracking-widest text-white uppercase transition-colors hover:bg-sky-dark"
            >
              Sign in
            </button>
          </form>

          <Link href="/" className="mt-5 inline-flex text-sm font-medium text-sky-deep hover:underline">
            Back to shop
          </Link>
        </div>
      </div>
    </div>
  );
}
