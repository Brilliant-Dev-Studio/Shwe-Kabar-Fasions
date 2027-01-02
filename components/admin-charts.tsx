"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatPrice } from "@/lib/catalog";

const axis = { fill: "#62717d", fontSize: 12 };
const grid = "#e7ecf0";

export function SalesAreaChart({
  data,
}: {
  data: Array<{ label: string; revenue: number; orders: number }>;
}) {
  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-[0_8px_24px_-18px_rgb(22_35_46/0.35)] sm:p-6">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-ink">Preview sales by day</h2>
        <p className="mt-1 text-sm text-muted">Revenue from sample catalog orders</p>
      </div>
      <div className="h-64 w-full sm:h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0090c8" stopOpacity={0.28} />
                <stop offset="100%" stopColor="#0090c8" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke={grid} vertical={false} />
            <XAxis dataKey="label" tick={axis} axisLine={false} tickLine={false} />
            <YAxis
              tick={axis}
              axisLine={false}
              tickLine={false}
              width={72}
              tickFormatter={(value) => `${Math.round(Number(value) / 1000)}k`}
            />
            <Tooltip
              formatter={(value) => [formatPrice(Number(value ?? 0)), "Revenue"]}
              contentStyle={{ borderRadius: 12, borderColor: "#e7ecf0", color: "#16232e" }}
            />
            <Area type="monotone" dataKey="revenue" stroke="#0090c8" strokeWidth={2.5} fill="url(#salesFill)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

export function ItemsBarChart({
  data,
}: {
  data: Array<{ name: string; count: number; stock: number }>;
}) {
  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-[0_8px_24px_-18px_rgb(22_35_46/0.35)] sm:p-6">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-ink">Catalog items by category</h2>
        <p className="mt-1 text-sm text-muted">Product count and stock from the catalog</p>
      </div>
      <div className="h-64 w-full sm:h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid stroke={grid} vertical={false} />
            <XAxis dataKey="name" tick={axis} axisLine={false} tickLine={false} interval={0} angle={-20} textAnchor="end" height={56} />
            <YAxis tick={axis} axisLine={false} tickLine={false} allowDecimals={false} width={36} />
            <Tooltip
              formatter={(value, name) => [Number(value ?? 0), name === "count" ? "Items" : "Stock"]}
              contentStyle={{ borderRadius: 12, borderColor: "#e7ecf0", color: "#16232e" }}
            />
            <Legend formatter={(value) => (value === "count" ? "Items" : "Stock")} />
            <Bar dataKey="count" fill="#0090c8" radius={[8, 8, 0, 0]} maxBarSize={28} />
            <Bar dataKey="stock" fill="#bfd734" radius={[8, 8, 0, 0]} maxBarSize={28} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
