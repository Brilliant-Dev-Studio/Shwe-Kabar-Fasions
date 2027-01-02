"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { CategoryIllustration } from "@/components/category-illustration";
import { useCategories } from "@/components/categories-context";
import { Icon } from "@/components/icons";
import { ProductCard } from "@/components/product-card";
import {
  clothingLines,
  formatPrice,
  type Category,
  type Product,
} from "@/lib/catalog";

type SortId = "featured" | "price-asc" | "price-desc" | "name";

const sorts: { id: SortId; label: string }[] = [
  { id: "featured", label: "Featured" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
  { id: "name", label: "Name" },
];

function digitsOnly(value: string) {
  return value.replace(/\D/g, "");
}

function SortMenu({ sort, onSort }: { sort: SortId; onSort: (value: SortId) => void }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const current = sorts.find((item) => item.id === sort) ?? sorts[0];

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Sort products, ${current.label}`}
        onClick={() => setOpen((value) => !value)}
        className="flex h-10 items-center gap-2 rounded-full bg-white px-4 text-sm font-medium text-sky-deep shadow-[0_8px_24px_-16px_rgb(22_35_46/0.28)] ring-1 ring-line hover:bg-sky-pale"
      >
        <span className="text-xs font-semibold tracking-wide text-brand-red uppercase">Sort</span>
        <span>{current.label}</span>
        <Icon name="chevron" className={`size-4 transition-transform ${open ? "-rotate-90" : "rotate-90"}`} />
      </button>
      {open ? (
        <ul
          role="listbox"
          aria-label="Sort products"
          className="absolute right-0 z-20 mt-2 w-56 overflow-hidden rounded-[20px] bg-white py-1.5 shadow-[0_18px_40px_-20px_rgb(22_35_46/0.35)] ring-1 ring-line"
        >
          {sorts.map((item) => {
            const selected = item.id === sort;
            return (
              <li key={item.id} role="option" aria-selected={selected}>
                <button
                  type="button"
                  onClick={() => {
                    onSort(item.id);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-sm ${
                    selected ? "bg-sky-pale font-semibold text-sky-dark" : "text-sky-deep hover:bg-[#f6f0e4]"
                  }`}
                >
                  {item.label}
                  {selected ? <Icon name="check" className="size-4" /> : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

function FilterPanel({
  lines,
  categoryId,
  subcategoryId,
  minPrice,
  maxPrice,
  priceFloor,
  priceCeil,
  saleOnly,
  onCategory,
  onSubcategory,
  onMinPrice,
  onMaxPrice,
  onSaleOnly,
  onClear,
  categoryCounts,
  subcategoryCounts,
  listingCount,
  categoryError,
}: {
  lines: Category[];
  categoryId: string | "all";
  subcategoryId: string | "all";
  minPrice: string;
  maxPrice: string;
  priceFloor: number;
  priceCeil: number;
  saleOnly: boolean;
  onCategory: (id: string | "all") => void;
  onSubcategory: (id: string | "all") => void;
  onMinPrice: (value: string) => void;
  onMaxPrice: (value: string) => void;
  onSaleOnly: (value: boolean) => void;
  onClear: () => void;
  categoryCounts: Record<string, number>;
  subcategoryCounts: Record<string, number>;
  listingCount: number;
  categoryError?: string;
}) {
  const row = "flex cursor-pointer items-center gap-2 rounded-2xl px-2 py-1.5 text-sm hover:bg-[#f6f0e4]";
  const selected = lines.find((category) => category.id === categoryId);
  const shownMin = minPrice === "" ? priceFloor : Number(minPrice);
  const shownMax = maxPrice === "" ? priceCeil : Number(maxPrice);
  return (
    <div className="flex flex-col gap-6 lg:min-h-0 lg:flex-1">
      <div className="flex shrink-0 items-center justify-between gap-3">
        <h2 className="text-lg font-bold tracking-tight">Filters</h2>
        <button type="button" onClick={onClear} className="text-sm font-medium text-sky-deep hover:text-sky-dark">
          Clear
        </button>
      </div>

      <div className="max-h-[min(32rem,62vh)] space-y-5 overflow-y-auto overscroll-contain pr-1 lg:max-h-none lg:min-h-0 lg:flex-1">
        <fieldset>
          <legend className="mb-3 text-sm font-semibold">Category</legend>
          {categoryError ? (
            <p className="text-sm">Could not load categories. {categoryError}</p>
          ) : (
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
          )}
        </fieldset>

        {selected && selected.subcategories.length > 0 ? (
          <fieldset>
            <legend className="mb-3 text-sm font-semibold">Subcategory</legend>
            <div className="space-y-1">
              <label className={`${row} ${subcategoryId === "all" ? "bg-sky-pale" : ""}`}>
                <input
                  type="radio"
                  name="listing-subcategory"
                  checked={subcategoryId === "all"}
                  onChange={() => onSubcategory("all")}
                  className="accent-sky-deep"
                />
                <span className="min-w-0 flex-1">All {selected.name}</span>
                <span className="text-xs text-sky-deep">{categoryCounts[selected.id] ?? 0}</span>
              </label>
              {selected.subcategories.map((sub) => (
                <label
                  key={sub.id}
                  className={`${row} ${subcategoryId === sub.id ? "bg-sky-pale" : ""}`}
                >
                  <input
                    type="radio"
                    name="listing-subcategory"
                    checked={subcategoryId === sub.id}
                    onChange={() => onSubcategory(sub.id)}
                    className="accent-sky-deep"
                  />
                  <span className="min-w-0 flex-1">{sub.name}</span>
                  <span className="text-xs text-sky-deep">{subcategoryCounts[sub.id] ?? 0}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ) : null}
      </div>

      <fieldset className="shrink-0">
        <legend className="mb-3 text-sm font-semibold">Price range</legend>
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1.5 text-xs font-medium text-sky-deep">
            Min (MMK)
            <input
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={minPrice}
              placeholder="Min price"
              onChange={(event) => onMinPrice(digitsOnly(event.target.value))}
              className="h-10 w-full rounded-full bg-[#f6f0e4] px-3.5 text-sm font-medium text-brand-red outline-none ring-1 ring-line placeholder:text-sky-deep/50 focus:ring-2 focus:ring-sky-deep"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-xs font-medium text-sky-deep">
            Max (MMK)
            <input
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={maxPrice}
              placeholder="Max price"
              onChange={(event) => onMaxPrice(digitsOnly(event.target.value))}
              className="h-10 w-full rounded-full bg-[#f6f0e4] px-3.5 text-sm font-medium text-brand-red outline-none ring-1 ring-line placeholder:text-sky-deep/50 focus:ring-2 focus:ring-sky-deep"
            />
          </label>
        </div>
        <p className="mt-2.5 text-sm font-medium text-sky-deep">
          {formatPrice(Number.isFinite(shownMin) ? shownMin : priceFloor)} – {formatPrice(Number.isFinite(shownMax) ? shownMax : priceCeil)}
        </p>
      </fieldset>

      <label className="flex shrink-0 cursor-pointer items-center gap-2 rounded-2xl px-2 py-1.5 text-sm font-medium hover:bg-[#f6f0e4]">
        <input
          type="checkbox"
          checked={saleOnly}
          onChange={(event) => onSaleOnly(event.target.checked)}
          className="size-4 accent-sky-deep"
        />
        Sale items only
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
  subcategoryId,
}: {
  title: string;
  subtitle?: string;
  products: Product[];
  empty: string;
  filters?: { href: string; label: string; active?: boolean }[];
  categoryId?: string;
  subcategoryId?: string;
}) {
  const router = useRouter();
  const { categories, error: categoryError } = useCategories();
  const [open, setOpen] = useState(false);
  const [line, setLine] = useState<string | "all">(categoryId ?? "all");
  const [sub, setSub] = useState<string | "all">(subcategoryId ?? "all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [saleOnly, setSaleOnly] = useState(false);
  const [sort, setSort] = useState<SortId>("featured");
  const activeCategory = categoryId ?? line;
  const activeSub = categoryId ? (subcategoryId ?? "all") : sub;

  const priceFloor = products.length ? Math.min(...products.map((product) => product.price)) : 0;
  const priceCeil = products.length ? Math.max(...products.map((product) => product.price)) : 0;
  const lines = categories.filter(
    (category) =>
      products.some((product) => product.categoryId === category.id) ||
      (clothingLines as string[]).includes(category.id),
  );
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const product of products) {
      counts[product.categoryId] = (counts[product.categoryId] ?? 0) + 1;
    }
    return counts;
  }, [products]);
  const subcategoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    if (activeCategory === "all") return counts;
    for (const product of products) {
      if (product.categoryId !== activeCategory) continue;
      counts[product.subcategoryId] = (counts[product.subcategoryId] ?? 0) + 1;
    }
    return counts;
  }, [products, activeCategory]);

  const shown = useMemo(() => {
    const min = minPrice === "" ? null : Number(minPrice);
    const max = maxPrice === "" ? null : Number(maxPrice);
    const next = products.filter((product) => {
      if (!categoryId && line !== "all" && product.categoryId !== line) return false;
      if (activeSub !== "all" && product.subcategoryId !== activeSub) return false;
      if (min !== null && Number.isFinite(min) && product.price < min) return false;
      if (max !== null && Number.isFinite(max) && product.price > max) return false;
      if (saleOnly && !product.compareAt) return false;
      return true;
    });
    if (sort === "price-asc") next.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") next.sort((a, b) => b.price - a.price);
    if (sort === "name") next.sort((a, b) => a.name.localeCompare(b.name));
    return next;
  }, [products, categoryId, line, activeSub, minPrice, maxPrice, saleOnly, sort]);

  const chooseCategory = (id: string | "all") => {
    if (categoryId) {
      router.push(id === "all" ? "/shop" : `/category/${id}`);
      return;
    }
    setLine(id);
    setSub("all");
  };

  const chooseSubcategory = (id: string | "all") => {
    if (categoryId) {
      router.push(id === "all" ? `/category/${categoryId}` : `/category/${categoryId}?sub=${id}`);
      return;
    }
    setSub(id);
  };

  const clear = () => {
    setMinPrice("");
    setMaxPrice("");
    setSaleOnly(false);
    setSort("featured");
    if (!categoryId) {
      setLine("all");
      setSub("all");
    } else if (subcategoryId) {
      router.push(`/category/${categoryId}`);
    }
  };

  const panel = (
    <FilterPanel
      lines={lines}
      categoryId={activeCategory}
      subcategoryId={activeSub}
      minPrice={minPrice}
      maxPrice={maxPrice}
      priceFloor={priceFloor}
      priceCeil={priceCeil}
      saleOnly={saleOnly}
      onCategory={chooseCategory}
      onSubcategory={chooseSubcategory}
      onMinPrice={setMinPrice}
      onMaxPrice={setMaxPrice}
      onSaleOnly={setSaleOnly}
      onClear={clear}
      categoryCounts={categoryCounts}
      subcategoryCounts={subcategoryCounts}
      listingCount={products.length}
      categoryError={categoryError}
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
        <aside className={`rounded-[28px] bg-white p-5 lg:sticky lg:top-28 lg:flex lg:max-h-[calc(100svh-8rem)] lg:flex-col lg:overflow-hidden ${open ? "block" : "hidden"}`}>{panel}</aside>
        <div>
          <div className="mb-4 flex justify-end">
            <SortMenu sort={sort} onSort={setSort} />
          </div>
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
