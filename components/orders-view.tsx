"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useCustomer } from "@/components/customer-context";

export function OrdersView() {
  const router = useRouter();
  const { customer, ready } = useCustomer();

  useEffect(() => {
    if (ready && !customer) router.replace("/login");
  }, [ready, customer, router]);

  if (!ready || !customer) {
    return (
      <main className="wrap min-h-[70svh] py-10 lg:py-14">
        <p className="text-sm text-muted">Loading orders…</p>
      </main>
    );
  }

  return (
    <main className="wrap min-h-[70svh] py-10 lg:py-14">
      <p className="text-sm text-muted">Customer area</p>
      <h1 className="mt-1 text-3xl font-semibold text-ink">Orders</h1>
      <div className="mt-8 rounded-[28px] bg-white p-8 text-center">
        <p className="text-lg font-semibold text-ink">No orders yet</p>
        <p className="mt-2 text-sm text-muted">Checkout and payment are not open yet. Items you add stay in your cart.</p>
        <Link href="/shop" className="btn mt-6 bg-lime text-ink">
          Continue shopping
        </Link>
      </div>
    </main>
  );
}
