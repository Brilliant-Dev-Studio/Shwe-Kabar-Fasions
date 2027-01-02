"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ItemsBarChart, SalesAreaChart } from "@/components/admin-charts";
import {
  availabilityLabel,
  catalogSummary,
  itemsByCategory,
  previewCustomers,
  previewOrders,
  salesByDay,
} from "@/lib/admin-preview";
import { categories, formatPrice, products } from "@/lib/catalog";

function formatWhen(value: string) {
  return new Date(value).toLocaleString("en-GB", {
    timeZone: "Asia/Rangoon",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function PageHead({ title, note }: { title: string; note?: string }) {
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{title}</h1>
      {note && <p className="mt-2 max-w-2xl text-sm text-muted">{note}</p>}
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const tone =
    status === "Delivered"
      ? "bg-lime-pale text-[#5d6c10]"
      : status === "Packing"
        ? "bg-sky-pale text-sky-dark"
        : "bg-[#f6f0e4] text-ink";
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}>{status}</span>;
}

export function AdminDashboardPage() {
  const summary = catalogSummary();
  const sales = salesByDay();
  const items = itemsByCategory();

  return (
    <main id="main" className="px-4 py-6 lg:px-8 lg:py-8">
      <PageHead
        title="Dashboard"
        note="Preview data: sales and customers come from sample orders derived from the catalog."
      />
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Items", value: String(summary.itemCount), hint: "Catalog products" },
          { label: "Total stock", value: String(summary.totalStock), hint: `${summary.lowStock} low stock` },
          { label: "Preview orders", value: String(summary.previewOrders), hint: `${summary.previewUnits} units` },
          { label: "Preview revenue", value: formatPrice(summary.previewRevenue), hint: "Sample orders" },
        ].map((card) => (
          <div key={card.label} className="rounded-2xl border border-line bg-white p-5 shadow-[0_8px_24px_-18px_rgb(22_35_46/0.35)]">
            <p className="text-sm text-muted">{card.label}</p>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-ink">{card.value}</p>
            <p className="mt-1 text-xs text-muted">{card.hint}</p>
          </div>
        ))}
      </section>

      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        <SalesAreaChart data={sales} />
        <ItemsBarChart data={items} />
      </div>

      <section className="mt-6 rounded-2xl border border-line bg-white p-5 shadow-[0_8px_24px_-18px_rgb(22_35_46/0.35)] sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-ink">Recent orders</h2>
          <Link href="/admin/orders" className="text-sm font-medium text-sky-deep hover:underline">
            View all
          </Link>
        </div>
        <ul className="mt-4 grid gap-3 md:hidden">
          {previewOrders.slice(0, 5).map((order) => (
            <li key={order.id} className="rounded-xl border border-line px-3 py-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium text-ink">{order.id}</p>
                  <p className="mt-1 text-sm text-muted">{order.customer}</p>
                </div>
                <p className="font-medium text-ink">{formatPrice(order.total)}</p>
              </div>
              <div className="mt-2">
                <StatusPill status={order.status} />
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-4 hidden overflow-x-auto md:block">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-muted">
                <th className="py-3 pr-3 font-medium">Order</th>
                <th className="py-3 pr-3 font-medium">Customer</th>
                <th className="py-3 pr-3 font-medium">Status</th>
                <th className="py-3 font-medium">Total</th>
              </tr>
            </thead>
            <tbody>
              {previewOrders.slice(0, 5).map((order) => (
                <tr key={order.id} className="border-b border-line/80">
                  <td className="py-3 pr-3 font-medium text-ink">{order.id}</td>
                  <td className="py-3 pr-3 text-muted">{order.customer}</td>
                  <td className="py-3 pr-3">
                    <StatusPill status={order.status} />
                  </td>
                  <td className="py-3 font-medium text-ink">{formatPrice(order.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

export function AdminItemsPage() {
  const [query, setQuery] = useState("");
  const [categoryId, setCategoryId] = useState("all");
  const items = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return products.filter((product) => {
      const category = categories.find((item) => item.id === product.categoryId);
      const matchesCategory = categoryId === "all" || product.categoryId === categoryId;
      const matchesQuery =
        !needle ||
        product.name.toLowerCase().includes(needle) ||
        product.nameMy.includes(query.trim()) ||
        product.sku.toLowerCase().includes(needle) ||
        category?.nameEn.toLowerCase().includes(needle);
      return matchesCategory && matchesQuery;
    });
  }, [categoryId, query]);

  return (
    <main id="main" className="px-4 py-6 lg:px-8 lg:py-8">
      <PageHead title="Items" note={`${items.length} of ${products.length} catalog products`} />
      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search name or SKU"
          className="h-11 rounded-xl border border-line bg-white px-4 text-sm text-ink outline-none focus:border-sky-deep"
        />
        <select
          value={categoryId}
          onChange={(event) => setCategoryId(event.target.value)}
          className="h-11 rounded-xl border border-line bg-white px-4 text-sm text-ink outline-none focus:border-sky-deep"
        >
          <option value="all">All categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.nameEn}
            </option>
          ))}
        </select>
      </div>

      <ul className="grid gap-3 md:hidden">
        {items.map((product) => {
          const category = categories.find((item) => item.id === product.categoryId);
          const availability = availabilityLabel(product.stock);
          return (
            <li key={product.id} className="rounded-2xl border border-line bg-white p-3">
              <Link href={`/product/${product.id}`} className="flex items-center gap-3">
                <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-surface">
                  <Image src={product.image} alt="" fill sizes="56px" className="object-cover" />
                </span>
                <span className="min-w-0">
                  <span className="block font-medium text-ink">{product.name}</span>
                  <span className="block text-xs text-muted">
                    {product.sku} · {category?.nameEn}
                  </span>
                </span>
              </Link>
              <div className="mt-3 flex items-center justify-between gap-3 text-sm text-ink">
                <span>{formatPrice(product.price)}</span>
                <span>Stock {product.stock}</span>
                <span className="text-xs font-semibold text-muted">{availability}</span>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="hidden overflow-x-auto rounded-2xl border border-line bg-white p-4 shadow-[0_8px_24px_-18px_rgb(22_35_46/0.35)] md:block">
        <table className="min-w-[720px] w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line text-muted">
              <th className="py-3 pr-3 font-medium">Item</th>
              <th className="py-3 pr-3 font-medium">SKU</th>
              <th className="py-3 pr-3 font-medium">Category</th>
              <th className="py-3 pr-3 font-medium">Price</th>
              <th className="py-3 pr-3 font-medium">Stock</th>
              <th className="py-3 font-medium">Availability</th>
            </tr>
          </thead>
          <tbody>
            {items.map((product) => {
              const category = categories.find((item) => item.id === product.categoryId);
              const availability = availabilityLabel(product.stock);
              return (
                <tr key={product.id} className="border-b border-line/80">
                  <td className="py-3 pr-3">
                    <Link href={`/product/${product.id}`} className="flex items-center gap-3">
                      <span className="relative size-11 shrink-0 overflow-hidden rounded-xl bg-surface">
                        <Image src={product.image} alt="" fill sizes="44px" className="object-cover" />
                      </span>
                      <span className="font-medium text-ink">{product.name}</span>
                    </Link>
                  </td>
                  <td className="py-3 pr-3 whitespace-nowrap text-muted">{product.sku}</td>
                  <td className="py-3 pr-3 text-ink">{category?.nameEn}</td>
                  <td className="py-3 pr-3 whitespace-nowrap text-ink">{formatPrice(product.price)}</td>
                  <td className="py-3 pr-3 text-ink">{product.stock}</td>
                  <td className="py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${availability === "Low stock" ? "bg-red-pale text-brand-red" : "bg-lime-pale text-[#5d6c10]"}`}>
                      {availability}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </main>
  );
}

export function AdminOrdersPage() {
  return (
    <main id="main" className="px-4 py-6 lg:px-8 lg:py-8">
      <PageHead
        title="Sales / Orders"
        note="Preview data: these sample orders are derived from the catalog. There is no real order store."
      />
      <ul className="grid gap-3">
        {previewOrders.map((order) => (
          <li key={order.id} className="rounded-2xl border border-line bg-white p-4 shadow-[0_8px_24px_-18px_rgb(22_35_46/0.35)] sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-ink">{order.id}</p>
                <p className="mt-1 text-sm text-muted">
                  {order.customer} · {formatWhen(order.placedAt)}
                </p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-ink">{formatPrice(order.total)}</p>
                <div className="mt-1">
                  <StatusPill status={order.status} />
                </div>
              </div>
            </div>
            <ul className="mt-4 grid gap-1 text-sm text-muted">
              {order.lines.map((line) => (
                <li key={`${order.id}-${line.product.id}-${line.size}`}>
                  {line.qty} × {line.product.name} · {line.size}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </main>
  );
}

export function AdminCustomersPage() {
  const customers = previewCustomers();
  return (
    <main id="main" className="px-4 py-6 lg:px-8 lg:py-8">
      <PageHead
        title="Customers"
        note="Preview data: these customers come from the sample catalog orders."
      />
      <ul className="grid gap-3 md:hidden">
        {customers.map((customer) => (
          <li key={customer.name} className="rounded-2xl border border-line bg-white p-4">
            <p className="font-medium text-ink">{customer.name}</p>
            <p className="mt-1 text-sm text-muted">
              {customer.orders} orders · {formatPrice(customer.spent)}
            </p>
            <p className="text-sm text-muted">Last order {formatWhen(customer.lastOrderAt)}</p>
          </li>
        ))}
      </ul>
      <div className="hidden overflow-x-auto rounded-2xl border border-line bg-white p-4 shadow-[0_8px_24px_-18px_rgb(22_35_46/0.35)] md:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line text-muted">
              <th className="py-3 pr-3 font-medium">Customer</th>
              <th className="py-3 pr-3 font-medium">Orders</th>
              <th className="py-3 pr-3 font-medium">Spent</th>
              <th className="py-3 font-medium">Last order</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((customer) => (
              <tr key={customer.name} className="border-b border-line/80">
                <td className="py-3 pr-3 font-medium text-ink">{customer.name}</td>
                <td className="py-3 pr-3 text-ink">{customer.orders}</td>
                <td className="py-3 pr-3 text-ink">{formatPrice(customer.spent)}</td>
                <td className="py-3 text-muted">{formatWhen(customer.lastOrderAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
