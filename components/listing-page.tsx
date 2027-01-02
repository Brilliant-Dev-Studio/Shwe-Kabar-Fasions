"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { CategoryIllustration } from "@/components/category-illustration";
import { ProductCard } from "@/components/product-card";
import {
  categories,
  clothingLines,
  formatPrice,
  type CategoryId,
  type Product,
} from "@/lib/catalog";

type SortId = "featured" | "price-asc" | "price-desc" | "name";

const sorts: { id: SortId; label: string }[] = [
  { id: "featured", label: "Featured" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
  { id: "name", label: "Name" },
];

function FilterPanel({
  lines,
  categoryId,
  minPrice,
  maxPrice,
  priceFloor,
  priceCeil,
  saleOnly,
  sort,
  onCategory,
  onMinPrice,
  onMaxPrice,
  onSaleOnly,
  onSort,
  onClear,
  categoryCounts,
  listingCount,
}: {
  lines: typeof categories;
  categoryId: CategoryId | "all";
  minPrice: string;
  maxPrice: string;
  priceFloor: number;
  priceCeil: number;
  saleOnly: boolean;
  sort: SortId;
  onCategory: (id: CategoryId | "all") => void;
  onMinPrice: (value: string) => void;
  onMaxPrice: (value: string) => void;
  onSaleOnly: (value: boolean) => void;
  onSort: (value: SortId) => void;
  onClear: () => void;
  categoryCounts: Record<string, number>;
  listingCount: number;
}) {
  const row = "flex cursor-pointer items-center gap-2 rounded-2xl px-2 py-1.5 text-sm hover:bg-[#f6f0e4]";
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold tracking-tight">Filters</h2>
        <button type="button" onClick={onClear} className="text-sm font-medium text-sky-deep hover:text-sky-dark">
          Clear
        </button>
      </div>

      <fieldset>
        <legend className="mb-3 text-sm font-semibold">Category</legend>
        <div className="space-y-1">
          <label className={`${row} ${categoryId === "all" ? "bg-sky-pale" : ""}`}>
            <input
              type="radio"
              name="listing-category"
              checked={categoryId === "all"}
              onChange={() => onCategory("all")}
              className="accent-sky-deep"
            />
            <span className="min-w-0 flex-1">All lines</span>
            <span className="text-xs text-sky-deep">{listingCount}</span>
          </label>
          {lines.map((category) => (
            <label
              key={category.id}
              className={`${row} ${categoryId === category.id ? "bg-sky-pale" : ""}`}
            >
              <input
                type="radio"
                name="listing-category"
                checked={categoryId === category.id}
                onChange={() => onCategory(category.id)}
                className="accent-sky-deep"
              />
              <CategoryIllustration id={category.id} className="size-8 shrink-0" />
              <span className="min-w-0 flex-1 leading-snug">
                {category.name}
                <span className="mt-0.5 block text-xs">{category.nameEn}</span>
              </span>
              <span className="text-xs text-sky-deep">{categoryCounts[category.id] ?? 0}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-3 text-sm font-semibold">Price range</legend>
        <div className="grid grid-cols-2 gap-2">
          <label className="text-xs">
            Min (MMK)
            <input
              type="number"
              inputMode="numeric"
              min={priceFloor}
              max={priceCeil}
              value={minPrice}
              placeholder={String(priceFloor)}
              onChange={(event) => onMinPrice(event.target.value)}
              className="mt-1 h-10 w-full rounded-full bg-[#f6f0e4] px-3 text-sm text-brand-red outline-none ring-1 ring-line focus:ring-2 focus:ring-sky-deep"
            />
          </label>
          <label className="text-xs">
            Max (MMK)
            <input
              type="number"
              inputMode="numeric"
              min={priceFloor}
              max={priceCeil}
              value={maxPrice}
              placeholder={String(priceCeil)}
              onChange={(event) => onMaxPrice(event.target.value)}
              className="mt-1 h-10 w-full rounded-full bg-[#f6f0e4] px-3 text-sm text-brand-red outline-none ring-1 ring-line focus:ring-2 focus:ring-sky-deep"
            />
          </label>
        </div>
        <p className="mt-2 text-xs">
          {formatPrice(priceFloor)} – {formatPrice(priceCeil)}
        </p>
      </fieldset>

      <label className="flex cursor-pointer items-center gap-2 rounded-2xl px-2 py-1.5 text-sm font-medium hover:bg-[#f6f0e4]">
        <input
          type="checkbox"
          checked={saleOnly}
          onChange={(event) => onSaleOnly(event.target.checked)}
          className="size-4 accent-sky-deep"
        />
        Sale items only
      </label>

      <label className="block text-sm font-semibold">
        Sort
        <select
          value={sort}
          onChange={(event) => onSort(event.target.value as SortId)}
          className="mt-2 h-10 w-full rounded-full bg-[#f6f0e4] px-3 text-sm font-medium text-sky-deep outline-none ring-1 ring-line focus:ring-2 focus:ring-sky-deep"
        >
          {sorts.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

export function ListingPage({
  title,
  subtitle,
  products,
  empty,
  filters,
  categoryId,
}: {
  title: string;
  subtitle?: string;
  products: Product[];
  empty: string;
  filters?: { href: string; label: string; active?: boolean }[];
  categoryId?: CategoryId;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [line, setLine] = useState<CategoryId | "all">(categoryId ?? "all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [saleOnly, setSaleOnly] = useState(false);
  const [sort, setSort] = useState<SortId>("featured");

  const priceFloor = products.length ? Math.min(...products.map((product) => product.price)) : 0;
  const priceCeil = products.length ? Math.max(...products.map((product) => product.price)) : 0;
  const lines = categories.filter((category) => products.some((product) => product.categoryId === category.id) || clothingLines.includes(category.id));
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const product of products) {
      counts[product.categoryId] = (counts[product.categoryId] ?? 0) + 1;
    }
    return counts;
  }, [products]);

  const shown = useMemo(() => {
    const min = minPrice === "" ? null : Number(minPrice);
    const max = maxPrice === "" ? null : Number(maxPrice);
    const next = products.filter((product) => {
      if (!categoryId && line !== "all" && product.categoryId !== line) return false;
      if (min !== null && Number.isFinite(min) && product.price < min) return false;
      if (max !== null && Number.isFinite(max) && product.price > max) return false;
      if (saleOnly && !product.compareAt) return false;
      return true;
    });
    if (sort === "price-asc") next.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") next.sort((a, b) => b.price - a.price);
    if (sort === "name") next.sort((a, b) => a.name.localeCompare(b.name));
    return next;
  }, [products, categoryId, line, minPrice, maxPrice, saleOnly, sort]);

  const chooseCategory = (id: CategoryId | "all") => {
    if (categoryId) {
      router.push(id === "all" ? "/shop" : `/category/${id}`);
      return;
    }
    setLine(id);
  };

  const clear = () => {
    setMinPrice("");
    setMaxPrice("");
    setSaleOnly(false);
    setSort("featured");
    if (!categoryId) setLine("all");
  };

  const panel = (
    <FilterPanel
      lines={lines}
      categoryId={categoryId ?? line}
      minPrice={minPrice}
      maxPrice={maxPrice}
      priceFloor={priceFloor}
      priceCeil={priceCeil}
      saleOnly={saleOnly}
      sort={sort}
      onCategory={chooseCategory}
      onMinPrice={setMinPrice}
      onMaxPrice={setMaxPrice}
      onSaleOnly={setSaleOnly}
      onSort={setSort}
      onClear={clear}
      categoryCounts={categoryCounts}
      listingCount={products.length}
    />
  );

  return (
    <main className="wrap min-h-[70svh] py-10 lg:py-14">
      <Link href="/" className="text-sm text-sky-deep hover:text-sky-dark">
        Home
      </Link>
      <div className="mt-4 flex flex-wrap items-baseline gap-3">
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        {subtitle ? <p className="font-myanmar text-lg">{subtitle}</p> : null}
        <p className="text-sm">
          {shown.length} {shown.length === 1 ? "product" : "products"}
        </p>
      </div>
      {filters && filters.length > 0 ? (
        <div className="mt-6 flex flex-wrap gap-2">
          {filters.map((filter) => (
            <Link
              key={filter.href}
              href={filter.href}
              className={`flex h-9 items-center rounded-full px-4 text-sm ${
                filter.active ? "bg-sky-deep text-white" : "bg-white text-sky-deep hover:bg-sky-pale"
              }`}
            >
              {filter.label}
            </Link>
          ))}
        </div>
      ) : null}

      <div className="mt-6 lg:hidden">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="flex h-10 items-center rounded-full bg-white px-4 text-sm font-medium text-sky-deep"
        >
          {open ? "Hide filters" : "Show filters"}
        </button>
      </div>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[280px_1fr]">
        <aside className={`rounded-[28px] bg-white p-5 lg:sticky lg:top-28 lg:block ${open ? "block" : "hidden"}`}>{panel}</aside>
        <div>
          {shown.length ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
              {shown.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="rounded-[28px] bg-white px-6 py-16 text-center">
              <p className="font-medium">{products.length ? "No products match these filters." : empty}</p>
              <Link href="/shop" className="btn mt-6 bg-lime text-ink">
                Browse all products
              </Link>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
