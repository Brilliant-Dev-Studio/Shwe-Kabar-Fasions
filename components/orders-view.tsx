"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useCustomer } from "@/components/customer-context";
import { OrderHistory } from "@/components/order-history";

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
      <div className="mt-8">
        <OrderHistory />
      </div>
    </main>
  );
}
