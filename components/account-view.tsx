"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useCustomer } from "@/components/customer-context";
import { useStore } from "@/components/store-context";

export function AccountView() {
  const router = useRouter();
  const { customer, ready, logout } = useCustomer();
  const { cart, cartReady } = useStore();

  useEffect(() => {
    if (ready && !customer) router.replace("/login");
  }, [ready, customer, router]);

  if (!ready || !customer) {
    return (
      <main className="wrap min-h-[70svh] py-10 lg:py-14">
        <p className="text-sm text-muted">Loading account…</p>
      </main>
    );
  }

  return (
    <main className="wrap min-h-[70svh] py-10 lg:py-14">
      <p className="text-sm text-muted">Customer area</p>
      <h1 className="mt-1 text-3xl font-semibold text-ink">My Account</h1>
      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <section className="rounded-[28px] bg-white p-6">
          <h2 className="text-lg font-semibold text-ink">{customer.name}</h2>
          <p className="mt-1 text-sm text-muted">{customer.email}</p>
          <p className="mt-4 text-sm text-ink">
            {customer.googleLinked ? "Google sign-in is linked." : "Signed in with email and password."}
          </p>
          <button
            type="button"
            className="btn mt-6 bg-sky-deep text-white"
            onClick={async () => {
              await logout();
              router.push("/login");
            }}
          >
            Sign out
          </button>
        </section>
        <section className="rounded-[28px] bg-white p-6">
          <h2 className="text-lg font-semibold text-ink">Shopping</h2>
          <p className="mt-2 text-sm text-muted">
            {!cartReady
              ? "Loading your cart…"
              : cart.length === 0
                ? "Your cart is empty."
                : `${cart.reduce((sum, line) => sum + line.qty, 0)} ${cart.reduce((sum, line) => sum + line.qty, 0) === 1 ? "item" : "items"} in your cart.`}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/orders" className="btn bg-lime text-ink">
              Orders
            </Link>
            <Link href="/cart" className="btn border border-line bg-white text-ink">
              Cart
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
