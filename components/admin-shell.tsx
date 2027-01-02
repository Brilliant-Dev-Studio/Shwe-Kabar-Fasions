"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  getPreviewAdminServerSnapshot,
  isPreviewAdminSignedIn,
  signOutPreviewAdmin,
  subscribePreviewAdmin,
} from "@/lib/admin-auth";

const links = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/items", label: "Items" },
  { href: "/admin/orders", label: "Sales / Orders" },
  { href: "/admin/customers", label: "Customers" },
];

function usePreviewAdminSession() {
  return useSyncExternalStore(
    subscribePreviewAdmin,
    isPreviewAdminSignedIn,
    getPreviewAdminServerSnapshot,
  );
}

export function AdminGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const signedIn = usePreviewAdminSession();

  useEffect(() => {
    if (!signedIn) router.replace("/admin/login");
  }, [router, signedIn]);

  if (!signedIn) {
    return (
      <main id="main" className="grid min-h-svh place-items-center bg-[#f4f6f8] px-4 text-ink">
        <p className="text-sm text-muted">Checking preview login…</p>
      </main>
    );
  }

  return children;
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLogin = pathname === "/admin/login";
  const signedIn = usePreviewAdminSession();
  const [menuOpen, setMenuOpen] = useState(false);

  if (isLogin) return children;

  const nav = (
    <nav className="grid gap-1">
      {links.map((link) => {
        const active = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            onClick={() => setMenuOpen(false)}
            className={`rounded-xl px-3 py-2.5 text-sm font-medium ${
              active ? "bg-white/12 text-white" : "text-white/70 hover:bg-white/8 hover:text-white"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-svh bg-[#f4f6f8] text-ink lg:grid lg:grid-cols-[248px_1fr]">
      <aside className="hidden bg-ink text-white lg:sticky lg:top-0 lg:flex lg:h-svh lg:flex-col lg:px-4 lg:py-5">
        <Link href="/admin" className="mb-8 flex items-center gap-3 px-2">
          <Image src="/logo-mark.png" alt="" width={545} height={303} sizes="64px" className="h-9 w-auto" />
          <span>
            <span className="block text-sm font-semibold text-white">Golden World</span>
            <span className="block text-xs text-white/55">Admin</span>
          </span>
        </Link>
        {nav}
        <div className="mt-auto grid gap-1 pt-6">
          <Link href="/" className="rounded-xl px-3 py-2.5 text-sm font-medium text-white/70 hover:bg-white/8 hover:text-white">
            View shop
          </Link>
          <button
            type="button"
            onClick={() => {
              signOutPreviewAdmin();
              router.replace("/admin/login");
            }}
            className="rounded-xl px-3 py-2.5 text-left text-sm font-medium text-white/70 hover:bg-white/8 hover:text-white"
          >
            Sign out
          </button>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-line bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
          <Link href="/admin" className="flex items-center gap-2">
            <Image src="/logo-mark.png" alt="" width={545} height={303} sizes="56px" className="h-8 w-auto" />
            <span className="text-sm font-semibold text-ink">Admin</span>
          </Link>
          <button
            type="button"
            className="rounded-full border border-line bg-white px-4 py-2 text-sm font-medium text-ink"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
          >
            Menu
          </button>
        </header>
        {menuOpen && (
          <div className="border-b border-line bg-ink p-4 text-white lg:hidden">
            {nav}
            <button
              type="button"
              onClick={() => {
                signOutPreviewAdmin();
                router.replace("/admin/login");
              }}
              className="mt-2 w-full rounded-xl px-3 py-2.5 text-left text-sm font-medium text-white/70 hover:bg-white/8 hover:text-white"
            >
              Sign out
            </button>
          </div>
        )}
        {signedIn ? children : (
          <main id="main" className="grid min-h-[50svh] place-items-center px-4">
            <p className="text-sm text-muted">Checking preview login…</p>
          </main>
        )}
        <div hidden>{signedIn ? null : children}</div>
      </div>
    </div>
  );
}
