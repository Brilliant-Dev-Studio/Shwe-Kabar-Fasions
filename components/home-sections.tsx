"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { CategoryIcon, Icon } from "@/components/icons";
import { ProductCard } from "@/components/product-card";
import { useStore, type Browse } from "@/components/store-context";
import {
  bestSellers,
  categories,
  discountOf,
  formatPrice,
  getCategory,
  products,
  saleItems,
  type CategoryId,
} from "@/lib/catalog";

const grid = "grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4";

function SectionHead({ title, onViewAll }: { title: string; onViewAll?: () => void }) {
  return (
    <div className="mb-6 flex items-center justify-between gap-4">
      <h2 className="text-2xl leading-tight font-bold tracking-tight sm:text-[2rem]">{title}</h2>
      {onViewAll && (
        <button type="button" onClick={onViewAll} className="flex h-10 shrink-0 items-center gap-1 rounded-full bg-surface px-4 text-sm font-medium transition-colors hover:bg-sky-pale hover:text-sky-dark">
          View all <Icon name="chevron" className="size-4" />
        </button>
      )}
    </div>
  );
}

function Hero() {
  const { setBrowse } = useStore();
  const maxOff = Math.max(...saleItems.map(discountOf));
  const pick = bestSellers[0];
  return (
    <section className="wrap grid gap-3 pt-2 sm:gap-4 lg:grid-cols-[1.55fr_1fr]">
      <div className="relative isolate grid overflow-hidden rounded-[32px] bg-sky-deep text-white sm:grid-cols-[1.1fr_1fr]">
        <div className="flex flex-col justify-center p-7 sm:py-12 sm:pr-2 sm:pl-10">
          <span className="w-fit rounded-full bg-lime px-3 py-1 text-xs font-semibold text-ink">ရွှေကမ္ဘာ အထည်ဆိုင်</span>
          <h1 className="mt-5 text-[2rem] leading-[1.4] font-bold xl:text-[2.6rem]">
            မိသားစုဝတ်စုံ အားလုံး ဒီမှာရှိတယ်
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-white/95 sm:text-[15px]">
            အဝတ်အစားကနေ စောင်၊ တဘက်၊ ထီးအထိ တစ်နေရာတည်းမှာ ဝယ်လိုက်ပါ။
          </p>
          <div className="mt-7 flex flex-wrap gap-2.5">
            <button type="button" onClick={() => setBrowse({ kind: "collection", collection: "all" })} className="btn bg-white text-sky-dark hover:bg-lime hover:text-ink">
              Shop now <Icon name="chevron" className="size-4" />
            </button>
            <a href="#categories" className="btn bg-white/15 text-white hover:bg-white/25">Categories</a>
          </div>
        </div>
        <div className="relative m-3 mt-0 aspect-[4/3] overflow-hidden rounded-[24px] sm:my-3 sm:ml-0 sm:aspect-auto sm:min-h-[480px]">
          <Image src="/images/cat-women.jpg" alt="Woman wearing a teal dress" fill preload sizes="(min-width: 1024px) 400px, 100vw" className="object-cover object-top" />
          <button
            type="button"
            onClick={() => setBrowse({ kind: "collection", collection: "best" })}
            className="absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-2xl bg-white/90 p-2 text-left text-ink backdrop-blur"
          >
            <span className="relative size-12 shrink-0 overflow-hidden rounded-xl">
              <Image src={pick.image} alt="" fill sizes="48px" className="object-cover" />
            </span>
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block text-[11px] font-medium text-sky-dark">Top best seller</span>
              <span className="block truncate text-sm font-semibold">{pick.name}</span>
              <span className="block text-xs text-muted">{formatPrice(pick.price)}</span>
            </span>
            <span className="mr-1 grid size-8 place-items-center rounded-full bg-sky-deep text-white">
              <Icon name="chevron" className="size-4" />
            </span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-1">
        <a href="#sale" className="group flex min-h-52 gap-3 overflow-hidden rounded-[32px] bg-brand-red p-3 text-white">
          <span className="flex flex-1 flex-col justify-between p-2 sm:p-4">
            <span className="w-fit rounded-full bg-white/20 px-3 py-1 text-xs font-medium">Sale items</span>
            <span>
              <span className="block text-sm">Up to</span>
              <span className="block text-4xl leading-none font-bold tracking-tight sm:text-5xl">{maxOff}%</span>
              <span className="mt-1 block font-semibold">off</span>
            </span>
          </span>
          <span className="relative hidden w-[46%] overflow-hidden rounded-[22px] sm:block">
            <Image src="/images/sale-look.jpg" alt="" fill sizes="240px" className="object-cover object-[60%_30%] transition-transform duration-500 group-hover:scale-[1.05]" />
          </span>
        </a>
        <div className="grid gap-3 sm:gap-4 lg:grid-cols-2">
          {([
            { id: "men", image: "/images/cat-men.jpg", bg: "bg-sky-pale" },
            { id: "boys", image: "/images/cat-kids.jpg", bg: "bg-lime-pale" },
          ] as const).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setBrowse({ kind: "category", categoryId: t.id })}
              className={`group flex items-center gap-3 overflow-hidden rounded-[24px] p-2.5 text-left sm:rounded-[28px] sm:p-3 lg:flex-col lg:items-stretch ${t.bg}`}
            >
              <span className="relative size-12 shrink-0 overflow-hidden rounded-2xl sm:size-20 lg:h-auto lg:min-h-32 lg:w-full lg:flex-1 lg:rounded-[20px]">
                <Image src={t.image} alt="" fill sizes="(min-width: 1024px) 240px, 80px" className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.05]" />
              </span>
              <span className="flex flex-1 items-center justify-between gap-1 text-xs font-semibold sm:text-sm lg:flex-none lg:px-1.5">
                {getCategory(t.id).name}
                <Icon name="chevron" className="hidden size-4 sm:block" />
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

const tints = ["bg-sky-pale text-sky-dark", "bg-red-pale text-brand-red", "bg-lime-pale text-[#6d7d12]"];

function Categories() {
  const { setBrowse } = useStore();
  const [activeId, setActiveId] = useState<CategoryId>("men");
  const active = getCategory(activeId);
  return (
    <section id="categories" className="wrap py-14 lg:py-20">
      <SectionHead title="Shop by category" />
      <ul className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1 lg:mx-0 lg:grid lg:grid-cols-6 lg:gap-y-5 lg:overflow-visible lg:px-0 xl:grid-cols-12">
        {categories.map((c, i) => {
          const on = c.id === activeId;
          return (
            <li key={c.id} className="w-20 shrink-0 lg:w-auto">
              <button
                type="button"
                aria-pressed={on}
                onClick={() => setActiveId(c.id)}
                className="group flex w-full flex-col items-center gap-2 text-center"
              >
                <span className={`grid size-16 place-items-center rounded-[22px] transition-all duration-200 group-hover:-translate-y-1 lg:size-[72px] ${on ? "bg-sky-deep text-white" : tints[i % 3]}`}>
                  <CategoryIcon id={c.id} className="size-7 lg:size-8" />
                </span>
                <span className={`text-xs leading-snug ${on ? "font-semibold text-sky-dark" : "font-medium"}`}>{c.name}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="mt-6 flex flex-col gap-4 rounded-[28px] bg-surface p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-2 font-semibold">{active.name}</span>
          {active.subcategories.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setBrowse({ kind: "category", categoryId: active.id, subcategoryId: s.id })}
              className="h-10 rounded-full bg-white px-4 text-sm font-medium transition-colors hover:bg-sky-deep hover:text-white"
            >
              {s.name}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setBrowse({ kind: "category", categoryId: active.id })} className="btn shrink-0 bg-sky-deep text-white hover:bg-sky-dark">
          Shop {active.nameEn} <Icon name="chevron" className="size-4" />
        </button>
      </div>
    </section>
  );
}

function BestSelling() {
  const { setBrowse } = useStore();
  const [filter, setFilter] = useState<CategoryId | "all">("all");
  const tabs = categories.filter((c) => bestSellers.some((p) => p.categoryId === c.id));
  const shown = filter === "all" ? bestSellers : bestSellers.filter((p) => p.categoryId === filter);
  return (
    <section id="best-selling" className="wrap pb-14 lg:pb-20">
      <SectionHead title="Best selling" onViewAll={() => setBrowse({ kind: "collection", collection: "best" })} />
      <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto">
        {[{ id: "all" as const, name: "All" }, ...tabs].map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={filter === t.id}
            onClick={() => setFilter(t.id)}
            className={`h-10 shrink-0 rounded-full px-5 text-sm font-medium transition-colors ${filter === t.id ? "bg-ink text-white" : "bg-surface text-muted hover:text-ink"}`}
          >
            {t.name}
          </button>
        ))}
      </div>
      <div className={grid}>
        {shown.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}

function SaleItems() {
  const { setBrowse } = useStore();
  const maxOff = Math.max(...saleItems.map(discountOf));
  const featured = saleItems.filter((p) => !p.bestSeller).slice(0, 4);
  return (
    <section id="sale" className="wrap pb-14 lg:pb-20">
      <div className="rounded-[36px] bg-red-pale p-3 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 px-2 pt-2 sm:pt-0">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-bold tracking-tight text-brand-red sm:text-[2rem]">Sale items</h2>
            <span className="rounded-full bg-brand-red px-3 py-1 text-xs font-semibold text-white">Up to {maxOff}% off</span>
          </div>
          <button type="button" onClick={() => setBrowse({ kind: "collection", collection: "sale" })} className="flex h-10 items-center gap-1 rounded-full bg-white px-4 text-sm font-medium transition-colors hover:bg-brand-red hover:text-white">
            View all <Icon name="chevron" className="size-4" />
          </button>
        </div>
        <div className={`${grid} [&>article]:bg-white`}>
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </section>
  );
}

const collectionTitles = {
  all: "All products",
  sale: "Sale items",
  best: "Best selling",
  saved: "Saved items",
};

function BrowseView({ browse }: { browse: Browse }) {
  const { setBrowse, wishlist } = useStore();
  const category = browse.kind === "category" ? getCategory(browse.categoryId) : null;

  let title: string;
  let shown;
  if (browse.kind === "category") {
    title = getCategory(browse.categoryId).name;
    shown = products.filter(
      (p) => p.categoryId === browse.categoryId && (!browse.subcategoryId || p.subcategoryId === browse.subcategoryId),
    );
  } else if (browse.kind === "search") {
    const query = browse.query.toLowerCase();
    title = `Results for "${browse.query}"`;
    shown = products.filter((p) => {
      const c = getCategory(p.categoryId);
      const sub = c.subcategories.find((s) => s.id === p.subcategoryId)?.name ?? "";
      return [p.name, c.name, c.nameEn, sub].some((text) => text.toLowerCase().includes(query));
    });
  } else {
    title = collectionTitles[browse.collection];
    shown = {
      all: products,
      sale: saleItems,
      best: bestSellers,
      saved: products.filter((p) => wishlist.includes(p.id)),
    }[browse.collection];
  }

  return (
    <section id="shop" className="wrap min-h-[70svh] py-10 lg:py-14">
      <button type="button" onClick={() => setBrowse(null)} className="flex items-center gap-1 text-sm text-muted hover:text-ink">
        <Icon name="back" className="size-4" /> Home
      </button>
      <div className="mt-4 flex flex-wrap items-baseline gap-3">
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        <p className="text-sm text-muted">{shown.length} {shown.length === 1 ? "product" : "products"}</p>
      </div>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[200px_1fr] lg:gap-12">
        <ul className="no-scrollbar flex gap-1.5 overflow-x-auto lg:sticky lg:top-28 lg:flex-col lg:gap-0.5 lg:overflow-visible">
          <li className="shrink-0">
            <SideLink active={browse.kind === "collection" && browse.collection === "all"} onClick={() => setBrowse({ kind: "collection", collection: "all" }, true)}>
              All products
            </SideLink>
          </li>
          {categories.map((c) => (
            <li key={c.id} className="shrink-0">
              <SideLink active={category?.id === c.id} onClick={() => setBrowse({ kind: "category", categoryId: c.id }, true)}>
                {c.name}
              </SideLink>
            </li>
          ))}
        </ul>

        <div>
          {category && browse.kind === "category" && (
            <div className="mb-8 flex flex-wrap gap-2">
              {[{ id: undefined, name: "All" }, ...category.subcategories].map((s) => {
                const active = browse.subcategoryId === s.id;
                return (
                  <button
                    key={s.id ?? "all"}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setBrowse({ kind: "category", categoryId: category.id, subcategoryId: s.id }, true)}
                    className={`h-9 rounded-full px-4 text-sm transition-colors ${active ? "bg-sky-deep text-white" : "bg-surface hover:bg-sky-pale"}`}
                  >
                    {s.name}
                  </button>
                );
              })}
            </div>
          )}
          {shown.length ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
              {shown.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <div className="rounded-[28px] bg-surface px-6 py-16 text-center">
              <p className="font-medium">
                {browse.kind === "collection" && browse.collection === "saved"
                  ? "Tap the heart on a product to save it here."
                  : "No products found here yet."}
              </p>
              <button
                type="button"
                onClick={() => setBrowse({ kind: "collection", collection: "all" }, true)}
                className="btn mt-6 bg-sky-deep text-white hover:bg-sky-dark"
              >
                Browse all products
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function SideLink({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-current={active || undefined} onClick={onClick} className={`w-full rounded-full px-4 py-2 text-left text-sm transition-colors ${active ? "bg-sky-pale font-semibold text-sky-dark" : "bg-surface text-muted hover:text-ink lg:bg-transparent lg:hover:bg-surface"}`}>
      {children}
    </button>
  );
}

export function HomeContent() {
  const { browse } = useStore();
  return (
    <main id="main">
      {browse ? (
        <BrowseView browse={browse} />
      ) : (
        <>
          <Hero />
          <Categories />
          <BestSelling />
          <SaleItems />
        </>
      )}
    </main>
  );
}

export function Footer() {
  const { setBrowse } = useStore();
  return (
    <footer className="rounded-t-[40px] bg-sky-pale">
      <div className="wrap grid gap-10 py-14 md:grid-cols-[1fr_2fr_1fr]">
        <div>
          <Image src="/logo.png" alt="Golden World ရွှေကမ္ဘာ အထည်ဆိုင် logo" width={112} height={112} className="mb-4 size-28" />
          <p className="text-xl font-bold tracking-tight text-brand-red">Golden World</p>
          <p className="mt-1 text-sm text-muted">ရွှေကမ္ဘာ အထည်ဆိုင်</p>
        </div>
        <div>
          <p className="text-sm font-semibold">Categories</p>
          <ul className="mt-4 grid grid-cols-2 gap-2.5 text-sm text-muted sm:grid-cols-3">
            {categories.map((c) => (
              <li key={c.id}>
                <button type="button" onClick={() => setBrowse({ kind: "category", categoryId: c.id })} className="text-left hover:text-sky-dark">
                  {c.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold">Shop</p>
          <ul className="mt-4 space-y-2.5 text-sm text-muted">
            {(["all", "best", "sale"] as const).map((k) => (
              <li key={k}>
                <button type="button" onClick={() => setBrowse({ kind: "collection", collection: k })} className="hover:text-sky-dark">
                  {collectionTitles[k]}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="wrap border-t border-sky/20 py-5 text-xs text-muted">© Golden World</div>
    </footer>
  );
}
