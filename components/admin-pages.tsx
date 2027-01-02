"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AdminConfirmDialog } from "@/components/admin-confirm-dialog";
import { downloadCsv } from "@/lib/admin-csv";
import { useAdminStore, type AdminOrder, type AdminProduct } from "@/lib/admin-store";
import { formatPrice } from "@/lib/catalog";

const PAGE_SIZE = 15;
const fieldClass =
  "rounded-md border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-sky-deep";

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
      <h1 className="text-xl font-bold text-ink">{title}</h1>
      {note ? <p className="mt-2 max-w-2xl text-sm text-muted">{note}</p> : null}
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const tone =
    status === "Delivered"
      ? "bg-emerald-50 text-emerald-700"
      : status === "Packing"
        ? "bg-sky-pale text-sky-dark"
        : status === "Paid"
          ? "bg-amber-50 text-amber-700"
          : "bg-zinc-100 text-muted";
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}>{status}</span>;
}

function ExportCsvButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-1.5 rounded-md border border-line px-2.5 py-1 text-xs font-semibold text-muted hover:border-sky-deep hover:text-sky-deep"
    >
      Export CSV
    </button>
  );
}

function monthKeyOf(value: string) {
  const date = new Date(value);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function mondayOf(date: Date) {
  const next = new Date(date);
  const day = next.getDay();
  next.setDate(next.getDate() + (day === 0 ? -6 : 1 - day));
  next.setHours(0, 0, 0, 0);
  return next;
}

function weekKeyOf(value: string) {
  const monday = mondayOf(new Date(value));
  return `${monday.getFullYear()}-${String(monday.getMonth() + 1).padStart(2, "0")}-${String(monday.getDate()).padStart(2, "0")}`;
}

function periodLabel(period: string) {
  if (period === "all") return "All time";
  if (period.startsWith("month:")) {
    const [year, month] = period.slice(6).split("-").map(Number);
    return new Date(year, month - 1, 1).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  }
  if (period.startsWith("week:")) {
    const start = new Date(period.slice(5));
    const end = new Date(start);
    end.setDate(end.getDate() + 6);
    return `${start.toLocaleDateString("en-GB", { day: "numeric", month: "short" })} – ${end.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}`;
  }
  return period;
}

function ProductThumb({ product }: { product: AdminProduct }) {
  return (
    <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md bg-zinc-100">
      {product.image.startsWith("data:") ? (
        // Local preview images stay in the browser; next/image is for catalog files.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={product.image} alt="" className="h-full w-full object-cover" />
      ) : (
        <Image src={product.image} alt="" fill sizes="48px" className="object-cover" />
      )}
    </span>
  );
}

export function AdminDashboardPage() {
  const { products, orders, categories } = useAdminStore();
  const [period, setPeriod] = useState("all");

  const availableMonths = Array.from(new Set(orders.map((order) => monthKeyOf(order.placedAt)))).sort((a, b) =>
    b.localeCompare(a),
  );
  const availableWeeks = Array.from(new Set(orders.map((order) => weekKeyOf(order.placedAt)))).sort((a, b) =>
    b.localeCompare(a),
  );

  const filteredOrders = orders.filter((order) => {
    if (period === "all") return true;
    if (period.startsWith("month:")) return monthKeyOf(order.placedAt) === period.slice(6);
    return weekKeyOf(order.placedAt) === period.slice(5);
  });

  const revenue = filteredOrders.reduce((sum, order) => sum + order.total, 0);
  const pending = filteredOrders.filter((order) => order.status === "Pending" || order.status === "Paid").length;
  const stats = [
    { label: "Items", value: String(products.length) },
    { label: "Orders", value: String(filteredOrders.length) },
    { label: "Revenue", value: formatPrice(revenue) },
    { label: "Pending invoices", value: String(pending) },
  ];

  const categoryName = (productId: string) => {
    const product = products.find((item) => item.id === productId);
    return categories.find((category) => category.id === product?.categoryId)?.nameEn ?? "Other";
  };

  const revenueByCategory = new Map<string, number>();
  for (const order of filteredOrders) {
    for (const line of order.lines) {
      const name = categoryName(line.productId);
      revenueByCategory.set(name, (revenueByCategory.get(name) ?? 0) + line.price * line.qty);
    }
  }
  const categoryData = Array.from(revenueByCategory, ([category, total]) => ({ category, total })).sort(
    (a, b) => b.total - a.total,
  );

  const trendMap = new Map<string, number>();
  for (const order of filteredOrders) {
    const key = new Date(order.placedAt).toLocaleDateString("en-GB", {
      timeZone: "Asia/Rangoon",
      day: "2-digit",
      month: "short",
    });
    trendMap.set(key, (trendMap.get(key) ?? 0) + 1);
  }
  const trendData = [...trendMap.entries()].map(([date, count]) => ({ date, orders: count }));

  const productRevenue = new Map<string, { title: string; revenue: number; units: number }>();
  for (const order of filteredOrders) {
    for (const line of order.lines) {
      const entry = productRevenue.get(line.productId) ?? { title: line.name, revenue: 0, units: 0 };
      entry.revenue += line.price * line.qty;
      entry.units += line.qty;
      productRevenue.set(line.productId, entry);
    }
  }
  const topProducts = Array.from(productRevenue.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  const lowStock = products
    .filter((product) => product.stock <= product.lowStockThreshold)
    .sort((a, b) => a.stock - b.stock);

  return (
    <main id="main" className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-ink">Dashboard</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            Preview data from the Golden World catalog and sample orders.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select value={period} onChange={(event) => setPeriod(event.target.value)} className={fieldClass}>
            <option value="all">All time</option>
            {availableWeeks.map((week) => (
              <option key={week} value={`week:${week}`}>
                {periodLabel(`week:${week}`)}
              </option>
            ))}
            {availableMonths.map((month) => (
              <option key={month} value={`month:${month}`}>
                {periodLabel(`month:${month}`)}
              </option>
            ))}
          </select>
          <ExportCsvButton
            onClick={() =>
              downloadCsv(`orders-${period.replace(":", "-")}.csv`, [
                ["Order ID", "Customer", "Phone", "Address", "Status", "Date", "Items", "Total"],
                ...filteredOrders.map((order) => [
                  order.id,
                  order.customer,
                  order.phone,
                  order.address,
                  order.status,
                  formatWhen(order.placedAt),
                  order.lines.reduce((sum, line) => sum + line.qty, 0),
                  order.total,
                ]),
              ])
            }
          />
          <Link href="/admin/items/new" className="text-sm font-medium text-sky-deep hover:underline">
            + Create item
          </Link>
        </div>
      </div>

      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {stats.map((card) => (
          <div key={card.label} className="rounded-md border border-line bg-white p-4">
            <p className="text-xs tracking-wide text-muted uppercase">{card.label}</p>
            <p className="mt-1 text-2xl font-bold text-ink">{card.value}</p>
          </div>
        ))}
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-md border border-line bg-white p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-sm font-bold tracking-wide text-ink uppercase">Revenue by category</h2>
            {categoryData.length > 0 ? (
              <ExportCsvButton
                onClick={() =>
                  downloadCsv(`revenue-by-category-${period.replace(":", "-")}.csv`, [
                    ["Category", "Revenue"],
                    ...categoryData.map((row) => [row.category, row.total]),
                  ])
                }
              />
            ) : null}
          </div>
          {categoryData.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted">No order data yet.</p>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData}>
                  <CartesianGrid vertical={false} stroke="#e7ecf0" />
                  <XAxis dataKey="category" tick={{ fontSize: 11, fill: "#62717d" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#62717d" }} axisLine={false} tickLine={false} width={48} />
                  <Tooltip formatter={(value) => formatPrice(Number(value ?? 0))} />
                  <Bar dataKey="total" fill="#0090c8" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="rounded-md border border-line bg-white p-5">
          <h2 className="mb-4 text-sm font-bold tracking-wide text-ink uppercase">
            Orders {period === "all" ? "" : `(${periodLabel(period)})`}
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid vertical={false} stroke="#e7ecf0" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#62717d" }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#62717d" }} axisLine={false} tickLine={false} width={28} />
                <Tooltip />
                <Line type="monotone" dataKey="orders" stroke="#0090c8" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <section className="mt-6 rounded-md border border-line bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-bold tracking-wide text-ink uppercase">Top products</h2>
          {topProducts.length > 0 ? (
            <ExportCsvButton
              onClick={() =>
                downloadCsv(`top-products-${period.replace(":", "-")}.csv`, [
                  ["Product", "Units sold", "Revenue"],
                  ...topProducts.map((product) => [product.title, product.units, product.revenue]),
                ])
              }
            />
          ) : null}
        </div>
        <table className="w-full text-left text-sm">
          <thead className="text-xs text-muted uppercase">
            <tr>
              <th className="py-2 font-semibold">Product</th>
              <th className="py-2 font-semibold">Units sold</th>
              <th className="py-2 font-semibold">Revenue</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {topProducts.map((product) => (
              <tr key={product.title}>
                <td className="py-2 font-medium text-ink">{product.title}</td>
                <td className="py-2 text-muted">{product.units}</td>
                <td className="py-2 font-medium text-ink">{formatPrice(product.revenue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="mt-6 rounded-md border border-line bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-bold tracking-wide text-ink uppercase">Low stock</h2>
          {lowStock.length > 0 ? (
            <ExportCsvButton
              onClick={() =>
                downloadCsv("low-stock.csv", [
                  ["Product", "Stock", "Threshold"],
                  ...lowStock.map((product) => [product.name, product.stock, product.lowStockThreshold]),
                ])
              }
            />
          ) : null}
        </div>
        <ul className="divide-y divide-line">
          {lowStock.map((product) => (
            <li key={product.id} className="flex items-center justify-between py-2 text-sm">
              <Link href={`/admin/items/${product.id}/edit`} className="font-medium text-ink hover:text-sky-deep">
                {product.name}
              </Link>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  product.stock <= 0 ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"
                }`}
              >
                {product.stock <= 0 ? "Out of stock" : `${product.stock} left`}
              </span>
            </li>
          ))}
          {lowStock.length === 0 ? (
            <li className="py-8 text-center text-sm text-muted">All items are well stocked.</li>
          ) : null}
        </ul>
      </section>
    </main>
  );
}

export function AdminItemsPage() {
  const { products, categories, updateProduct, removeProduct } = useAdminStore();
  const [query, setQuery] = useState("");
  const [categoryId, setCategoryId] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [pendingDelete, setPendingDelete] = useState<AdminProduct | null>(null);
  const [pendingBulk, setPendingBulk] = useState(false);

  const mains = categories.filter((category) => !category.parentId);
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory = categoryId === "all" || product.categoryId === categoryId;
      const matchesQuery =
        !needle ||
        product.name.toLowerCase().includes(needle) ||
        product.sku.toLowerCase().includes(needle);
      const low = product.stock > 0 && product.stock <= product.lowStockThreshold;
      const matchesStock =
        stockFilter === "all" ||
        (stockFilter === "in" && product.stock > product.lowStockThreshold) ||
        (stockFilter === "low" && low) ||
        (stockFilter === "out" && product.stock <= 0);
      return matchesCategory && matchesQuery && matchesStock;
    });
  }, [categoryId, products, query, stockFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const pageIds = pageItems.map((product) => product.id);
  const allPageSelected = pageIds.length > 0 && pageIds.every((id) => selectedIds.has(id));

  function toggleSelect(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <main id="main" className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center justify-between gap-3">
        <PageHead title="Items" note={`${filtered.length} of ${products.length} catalog products`} />
        <Link
          href="/admin/items/new"
          className="rounded-md bg-sky-deep px-4 py-2 text-xs font-semibold tracking-widest text-white uppercase hover:bg-sky-dark"
        >
          + Create item
        </Link>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setPage(1);
          }}
          placeholder="Search name or SKU"
          className={`${fieldClass} w-full`}
        />
        <select
          value={categoryId}
          onChange={(event) => {
            setCategoryId(event.target.value);
            setPage(1);
          }}
          className={`${fieldClass} sm:w-48`}
        >
          <option value="all">All categories</option>
          {mains.map((category) => (
            <option key={category.id} value={category.id}>
              {category.nameEn}
            </option>
          ))}
        </select>
        <select
          value={stockFilter}
          onChange={(event) => {
            setStockFilter(event.target.value);
            setPage(1);
          }}
          className={`${fieldClass} sm:w-40`}
        >
          <option value="all">All stock</option>
          <option value="in">In stock</option>
          <option value="low">Low stock</option>
          <option value="out">Out of stock</option>
        </select>
      </div>

      {selectedIds.size > 0 ? (
        <div className="mb-4 flex items-center justify-between rounded-md border border-sky-deep/30 bg-sky-pale px-4 py-2.5">
          <span className="text-sm font-medium text-ink">{selectedIds.size} selected</span>
          <div className="flex gap-3">
            <button type="button" onClick={() => setSelectedIds(new Set())} className="text-xs text-muted">
              Clear
            </button>
            <button
              type="button"
              onClick={() => setPendingBulk(true)}
              className="rounded-md bg-sky-deep px-3 py-1.5 text-xs font-semibold text-white"
            >
              Delete selected
            </button>
          </div>
        </div>
      ) : null}

      <ul className="space-y-3 sm:hidden">
        {pageItems.map((product) => (
          <li key={product.id} className="rounded-md border border-line bg-white p-3">
            <div className="flex gap-3">
              <input
                type="checkbox"
                checked={selectedIds.has(product.id)}
                onChange={() => toggleSelect(product.id)}
                aria-label={`Select ${product.name}`}
              />
              <ProductThumb product={product} />
              <div className="min-w-0 flex-1">
                <p className="font-medium text-ink">
                  {product.name}
                  {product.isHidden ? <span className="ml-1.5 text-[10px] text-muted">Hidden</span> : null}
                </p>
                <p className="text-xs text-muted">{product.sku}</p>
                <p className="mt-1 text-sm font-semibold">{formatPrice(product.price)}</p>
              </div>
            </div>
            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => void updateProduct(product.id, { isHidden: !product.isHidden })}
                className="rounded-md border border-line px-2 py-1 text-xs"
              >
                {product.isHidden ? "Show" : "Hide"}
              </button>
              <Link href={`/admin/items/${product.id}/edit`} className="rounded-md border border-line px-2 py-1 text-xs">
                Edit
              </Link>
              <button
                type="button"
                onClick={() => setPendingDelete(product)}
                className="rounded-md border border-line px-2 py-1 text-xs"
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>

      <div className="hidden overflow-x-auto rounded-md border border-line bg-white sm:block">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-zinc-50 text-xs text-muted uppercase">
            <tr>
              <th className="w-10 px-4 py-3">
                <input
                  type="checkbox"
                  checked={allPageSelected}
                  onChange={() => {
                    setSelectedIds((prev) => {
                      const next = new Set(prev);
                      if (allPageSelected) pageIds.forEach((id) => next.delete(id));
                      else pageIds.forEach((id) => next.add(id));
                      return next;
                    });
                  }}
                  aria-label="Select all on page"
                />
              </th>
              <th className="px-4 py-3 font-semibold">Item</th>
              <th className="px-4 py-3 font-semibold">Category</th>
              <th className="px-4 py-3 font-semibold">Price</th>
              <th className="px-4 py-3 font-semibold">Stock</th>
              <th className="px-4 py-3 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {pageItems.map((product) => (
              <tr key={product.id}>
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={selectedIds.has(product.id)}
                    onChange={() => toggleSelect(product.id)}
                    aria-label={`Select ${product.name}`}
                  />
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <ProductThumb product={product} />
                    <span className="font-medium text-ink">
                      {product.name}
                      {product.isHidden ? (
                        <span className="ml-1.5 rounded-full bg-zinc-100 px-1.5 py-0.5 text-[10px] text-muted">
                          Hidden
                        </span>
                      ) : null}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 text-muted">
                  {mains.find((category) => category.id === product.categoryId)?.nameEn}
                </td>
                <td className="px-4 py-3 font-medium">{formatPrice(product.price)}</td>
                <td className="px-4 py-3">{product.stock}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => void updateProduct(product.id, { isHidden: !product.isHidden })}
                      className="rounded-md border border-line px-2 py-1 text-xs"
                    >
                      {product.isHidden ? "Show" : "Hide"}
                    </button>
                    <Link
                      href={`/admin/items/${product.id}/edit`}
                      className="rounded-md border border-line px-2 py-1 text-xs"
                    >
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => setPendingDelete(product)}
                      className="rounded-md border border-line px-2 py-1 text-xs"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filtered.length > 0 ? (
        <div className="mt-4 flex items-center justify-between text-sm">
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => setPage((value) => Math.max(1, value - 1))}
            className="rounded-md border border-line px-3 py-1.5 disabled:opacity-40"
          >
            Prev
          </button>
          <span className="text-muted">
            Page {currentPage} of {totalPages}
          </span>
          <button
            type="button"
            disabled={currentPage === totalPages}
            onClick={() => setPage((value) => Math.min(totalPages, value + 1))}
            className="rounded-md border border-line px-3 py-1.5 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      ) : null}

      <AdminConfirmDialog
        open={!!pendingDelete}
        title="Delete this item?"
        description={pendingDelete ? `"${pendingDelete.name}" will be removed from the preview catalog.` : undefined}
        onConfirm={() => {
          if (pendingDelete) void removeProduct(pendingDelete.id);
          setPendingDelete(null);
        }}
        onCancel={() => setPendingDelete(null)}
      />
      <AdminConfirmDialog
        open={pendingBulk}
        title={`Delete ${selectedIds.size} items?`}
        description="This removes them from the preview catalog."
        onConfirm={() => {
          selectedIds.forEach((id) => void removeProduct(id));
          setSelectedIds(new Set());
          setPendingBulk(false);
        }}
        onCancel={() => setPendingBulk(false)}
      />
    </main>
  );
}

export function AdminOrdersPage() {
  const { orders } = useAdminStore();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [refreshNote, setRefreshNote] = useState("");

  const filtered = orders.filter((order) => {
    if (statusFilter !== "all" && order.status !== statusFilter) return false;
    const needle = query.trim().toLowerCase();
    if (!needle) return true;
    return (
      order.id.toLowerCase().includes(needle) ||
      order.customer.toLowerCase().includes(needle) ||
      order.phone.toLowerCase().includes(needle)
    );
  });
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <main id="main" className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center justify-between gap-3">
        <PageHead
          title="Sales / Orders"
          note="Preview data: these sample orders are derived from the catalog."
        />
        <button
          type="button"
          onClick={() => setRefreshNote(`Updated ${new Date().toLocaleTimeString("en-GB")}`)}
          className="rounded-md border border-line px-3 py-1.5 text-xs font-semibold text-muted hover:border-sky-deep hover:text-sky-deep"
        >
          Refresh
        </button>
      </div>
      {refreshNote ? <p className="mb-3 text-xs text-muted">{refreshNote}</p> : null}

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <input
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setPage(1);
          }}
          placeholder="Search order ID, customer, phone…"
          className={`${fieldClass} w-full`}
        />
        <select
          value={statusFilter}
          onChange={(event) => {
            setStatusFilter(event.target.value);
            setPage(1);
          }}
          className={`${fieldClass} sm:w-44`}
        >
          <option value="all">All statuses</option>
          <option value="Pending">Pending</option>
          <option value="Paid">Paid</option>
          <option value="Packing">Packing</option>
          <option value="Delivered">Delivered</option>
        </select>
      </div>

      <ul className="space-y-3 sm:hidden">
        {pageItems.map((order) => (
          <OrderCard key={order.id} order={order} />
        ))}
      </ul>

      <div className="hidden overflow-x-auto rounded-md border border-line bg-white sm:block">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-zinc-50 text-xs text-muted uppercase">
            <tr>
              <th className="px-4 py-3 font-semibold">Order</th>
              <th className="px-4 py-3 font-semibold">Customer</th>
              <th className="px-4 py-3 font-semibold">Items</th>
              <th className="px-4 py-3 font-semibold">Total</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Date</th>
              <th className="px-4 py-3 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {pageItems.map((order) => (
              <tr key={order.id}>
                <td className="px-4 py-3">
                  <Link href={`/admin/orders/${order.id}`} className="font-medium text-sky-deep hover:underline">
                    {order.id}
                  </Link>
                </td>
                <td className="px-4 py-3">{order.customer}</td>
                <td className="px-4 py-3 text-muted">{order.lines.reduce((sum, line) => sum + line.qty, 0)}</td>
                <td className="px-4 py-3 font-medium">{formatPrice(order.total)}</td>
                <td className="px-4 py-3">
                  <StatusPill status={order.status} />
                </td>
                <td className="px-4 py-3 text-muted">{formatWhen(order.placedAt)}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <Link href={`/admin/orders/${order.id}`} className="text-xs font-medium text-sky-deep">
                      View
                    </Link>
                    <Link href={`/admin/orders/${order.id}/invoice`} className="text-xs font-medium text-sky-deep">
                      Invoice
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filtered.length > 0 ? (
        <div className="mt-4 flex items-center justify-between text-sm">
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => setPage((value) => Math.max(1, value - 1))}
            className="rounded-md border border-line px-3 py-1.5 disabled:opacity-40"
          >
            Prev
          </button>
          <span className="text-muted">
            Page {currentPage} of {totalPages}
          </span>
          <button
            type="button"
            disabled={currentPage === totalPages}
            onClick={() => setPage((value) => Math.min(totalPages, value + 1))}
            className="rounded-md border border-line px-3 py-1.5 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      ) : (
        <p className="rounded-md border border-line bg-white py-8 text-center text-sm text-muted">
          No orders match your filters.
        </p>
      )}
    </main>
  );
}

function OrderCard({ order }: { order: AdminOrder }) {
  return (
    <li className="rounded-md border border-line bg-white p-4">
      <Link href={`/admin/orders/${order.id}`}>
        <div className="flex items-center justify-between gap-3">
          <p className="font-medium text-sky-deep">{order.id}</p>
          <StatusPill status={order.status} />
        </div>
        <p className="mt-1 text-sm text-ink">{order.customer}</p>
        <p className="mt-2 text-sm font-semibold">{formatPrice(order.total)}</p>
      </Link>
      <div className="mt-3 flex gap-2">
        <Link href={`/admin/orders/${order.id}`} className="flex-1 rounded-md border border-line py-2 text-center text-xs">
          View
        </Link>
        <Link
          href={`/admin/orders/${order.id}/invoice`}
          className="flex-1 rounded-md border border-line py-2 text-center text-xs"
        >
          Invoice
        </Link>
      </div>
    </li>
  );
}

export function AdminCustomersPage() {
  const { orders } = useAdminStore();
  const customers = useMemo(() => {
    const map = new Map<string, { name: string; orders: number; spent: number; lastOrderAt: string }>();
    for (const order of orders) {
      const current = map.get(order.customer);
      if (!current) {
        map.set(order.customer, {
          name: order.customer,
          orders: 1,
          spent: order.total,
          lastOrderAt: order.placedAt,
        });
        continue;
      }
      current.orders += 1;
      current.spent += order.total;
      if (order.placedAt > current.lastOrderAt) current.lastOrderAt = order.placedAt;
    }
    return [...map.values()].sort((a, b) => b.spent - a.spent);
  }, [orders]);

  return (
    <main id="main" className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <PageHead title="Customers" note="Preview data: these customers come from the sample catalog orders." />
      <ul className="space-y-3 sm:hidden">
        {customers.map((customer) => (
          <li key={customer.name} className="rounded-md border border-line bg-white p-4">
            <p className="font-medium text-ink">{customer.name}</p>
            <p className="mt-1 text-sm text-muted">
              {customer.orders} orders · {formatPrice(customer.spent)}
            </p>
          </li>
        ))}
      </ul>
      <div className="hidden overflow-x-auto rounded-md border border-line bg-white sm:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-50 text-xs text-muted uppercase">
            <tr>
              <th className="px-4 py-3 font-semibold">Customer</th>
              <th className="px-4 py-3 font-semibold">Orders</th>
              <th className="px-4 py-3 font-semibold">Spent</th>
              <th className="px-4 py-3 font-semibold">Last order</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {customers.map((customer) => (
              <tr key={customer.name}>
                <td className="px-4 py-3 font-medium text-ink">{customer.name}</td>
                <td className="px-4 py-3">{customer.orders}</td>
                <td className="px-4 py-3 font-medium">{formatPrice(customer.spent)}</td>
                <td className="px-4 py-3 text-muted">{formatWhen(customer.lastOrderAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
