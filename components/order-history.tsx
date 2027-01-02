"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/catalog";
import {
  customerOrderStatusPath,
  normalizeCustomerOrderStatus,
  orderItemImage,
  previewCustomerOrders,
  type CustomerOrder,
  type CustomerOrderItem,
} from "@/lib/customer-order-preview";

function formatOrderDate(value: string) {
  return new Date(value).toLocaleString("en-GB", {
    timeZone: "Asia/Yangon",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function OrderItemImage({ item }: { item: CustomerOrderItem }) {
  const src = orderItemImage(item);
  if (!src) {
    return <div className="size-16 shrink-0 rounded-2xl bg-surface" aria-hidden="true" />;
  }
  if (src.startsWith("data:") || src.startsWith("blob:") || src.startsWith("http://") || src.startsWith("https://")) {
    return (
      // Catalog uploads and remote product photos can be data URLs or external links.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={item.name} className="size-16 shrink-0 rounded-2xl object-cover" />
    );
  }
  return (
    <span className="relative size-16 shrink-0 overflow-hidden rounded-2xl bg-surface">
      <Image src={src} alt={item.name} fill sizes="64px" className="object-cover" />
    </span>
  );
}

function OrderStatusPath({ status }: { status: string }) {
  const current = normalizeCustomerOrderStatus(status);
  const currentIndex = customerOrderStatusPath.indexOf(current);

  return (
    <ol className="mt-4 grid grid-cols-4 gap-1" aria-label={`Order status: ${current}`}>
      {customerOrderStatusPath.map((step, index) => {
        const reached = index <= currentIndex;
        const active = index === currentIndex;
        return (
          <li key={step} className="min-w-0 text-center">
            <span className="flex h-4 items-center">
              <span className={`h-0.5 flex-1 ${index === 0 ? "bg-transparent" : reached ? "bg-sky-deep" : "bg-line"}`} />
              <span
                className={`shrink-0 rounded-full ${active ? "size-4" : "size-2.5"} ${reached ? "bg-sky-deep" : "bg-line"} ${active ? "ring-4 ring-sky-pale" : ""}`}
              />
              <span
                className={`h-0.5 flex-1 ${index === customerOrderStatusPath.length - 1 ? "bg-transparent" : index < currentIndex ? "bg-sky-deep" : "bg-line"}`}
              />
            </span>
            <span className={`mt-2 block truncate text-[11px] sm:text-xs ${reached ? "font-semibold text-sky-deep" : "font-medium text-muted"}`}>
              {step}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function OrderCard({ order }: { order: CustomerOrder }) {
  return (
    <article className="rounded-[28px] bg-white p-5 sm:p-6">
      <div>
        <p className="text-sm text-muted">Order number</p>
        <h3 className="mt-1 text-lg font-semibold text-ink">{order.id}</h3>
      </div>
      <p className="mt-3 text-sm text-muted">{formatOrderDate(order.placedAt)}</p>
      <OrderStatusPath status={order.status} />
      <ul className="mt-5 space-y-3 text-sm text-ink">
        {order.items.map((item) => (
          <li key={`${order.id}-${item.name}-${item.size}`} className="flex items-center gap-3">
            <OrderItemImage item={item} />
            <span className="min-w-0 flex-1">
              {item.name} · {item.size} × {item.qty}
            </span>
            <span className="shrink-0 font-medium">{formatPrice(item.price * item.qty)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex justify-between border-t border-line pt-4 text-sm font-semibold text-ink">
        <span>Total</span>
        <span>{formatPrice(order.total)}</span>
      </div>
    </article>
  );
}

export function OrderHistory() {
  const [orders, setOrders] = useState<CustomerOrder[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/account/orders", { cache: "no-store" })
      .then(async (response) => {
        const body = (await response.json()) as { orders?: CustomerOrder[]; error?: string };
        if (cancelled) return;
        if (!response.ok) throw new Error(body.error || "Could not load orders.");
        setOrders(body.orders ?? []);
      })
      .catch((caught) => {
        if (cancelled) return;
        setOrders(null);
        setError(caught instanceof Error ? caught.message : "Could not load orders.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!orders && !error) {
    return (
      <div className="rounded-[28px] bg-white p-8 text-center">
        <p className="text-sm text-muted">Loading orders…</p>
      </div>
    );
  }

  if (!orders) {
    return (
      <div className="rounded-[28px] bg-white p-8 text-center">
        <p className="text-sm text-brand-red">{error}</p>
      </div>
    );
  }

  const preview = orders.length === 0;
  const shown = preview ? previewCustomerOrders : orders;

  return (
    <div className="space-y-4">
      {preview && (
        <div className="rounded-[28px] bg-white px-5 py-4 text-sm text-ink">
          <p className="font-semibold">Preview data</p>
          <p className="mt-1 text-muted">These sample orders are for preview only. They are not real purchases.</p>
        </div>
      )}
      {error ? <p className="text-sm text-brand-red">{error}</p> : null}
      {shown.map((order) => (
        <OrderCard key={order.id} order={order} />
      ))}
      <div className="pt-2 text-center">
        <Link href="/shop" className="btn bg-lime text-ink">
          Continue shopping
        </Link>
      </div>
    </div>
  );
}
