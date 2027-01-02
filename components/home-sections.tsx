"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { CategoryIllustration } from "@/components/category-illustration";
import { Icon } from "@/components/icons";
import { ProductCard } from "@/components/product-card";
import {
  clothingLines,
  discountOf,
  formatPrice,
  type Category,
  type Product,
} from "@/lib/catalog";
import { bestSellerProducts, productsInCategory, saleProducts } from "@/lib/storefront-catalog";

const homeLines = [
  { id: "men" as const, title: "အမျိုးသားဝတ် (Men)" },
  { id: "women" as const, title: "အမျိုးသမီးဝတ် (Women)" },
  { id: "boys" as const, title: "ကျား ကလေးဝတ် (Boys)" },
  { id: "girls" as const, title: "မ ကလေးဝတ် (Girls)" },
];

function ProductRow({ products }: { products: Product[] }) {
  return (
    <div className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pb-2 sm:gap-4">
      {products.map((product) => (
        <div
          key={product.id}
          className="w-[calc((100%-0.75rem)/2.15)] shrink-0 snap-start sm:w-[220px] lg:w-[calc((100%-3rem)/4.15)]"
        >
          <ProductCard product={product} />
        </div>
      ))}
    </div>
  );
}

function SectionHead({ title, href }: { title: string; href?: string }) {
  return (
    <div className="mb-6 flex items-center justify-between gap-4">
      <h2 className="text-2xl leading-tight font-bold tracking-tight sm:text-[2rem]">{title}</h2>
      {href && (
        <Link href={href} className="flex h-10 shrink-0 items-center gap-1 rounded-full bg-white px-4 text-sm font-medium text-sky-deep transition-colors hover:bg-sky-pale">
          View all <Icon name="chevron" className="size-4" />
        </Link>
      )}
    </div>
  );
}

function SlideImage({ src, alt, className }: { src: string; alt: string; className?: string }) {
  if (src.startsWith("data:") || src.startsWith("blob:")) {
    // Admin preview uploads stay in the database as data URLs.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} className={className} />;
  }
  return <Image src={src} alt={alt} fill sizes="(min-width: 1024px) 70vw, 100vw" className={className} />;
}

function Hero({ products, browseCategories }: { products: Product[]; browseCategories: Category[] }) {
  const saleItems = saleProducts(products);
  const bestSellers = bestSellerProducts(products);
  const maxOff = saleItems.length ? Math.max(...saleItems.map(discountOf)) : 0;
  const pick = bestSellers[0] ?? products[0];
  return (
    <section className="wrap grid gap-3 pt-2 sm:gap-4 lg:grid-cols-[1.55fr_1fr]">
      <div className="relative isolate grid overflow-hidden rounded-[32px] bg-sky-deep text-white sm:grid-cols-[1.1fr_1fr]">
        <div className="flex flex-col justify-center p-7 sm:py-12 sm:pr-2 sm:pl-10">
          <span className="w-fit rounded-full bg-lime px-3 py-1 text-xs font-semibold text-ink">ရွှေကမ္ဘာ အထည်ဆိုင်</span>
          <h1 className="mt-5 text-[2rem] leading-[1.4] font-bold text-white xl:text-[2.6rem]">
            မိသားစုဝတ်စုံ အားလုံး ဒီမှာရှိတယ်
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-white/95 sm:text-[15px]">
            အမျိုးသားဝတ်၊ အမျိုးသမီးဝတ်၊ ကလေးဝတ်၊ ထီး၊ မိုးကာနှင့် အိမ်သုံးအထည်များကို တစ်နေရာတည်းမှာ ကြည့်ပါ။
          </p>
          <div className="mt-7 flex flex-wrap gap-2.5">
            <Link href="/shop" className="btn bg-lime text-ink hover:bg-white">
              Shop now <Icon name="chevron" className="size-4" />
            </Link>
            <a href="#categories" className="btn bg-white/15 text-white hover:bg-white/25">
              Categories
            </a>
          </div>
        </div>
        <div className="relative m-3 mt-0 aspect-[4/3] overflow-hidden rounded-[24px] sm:my-3 sm:ml-0 sm:aspect-auto sm:min-h-[480px]">
          <Image src="/images/cat-women.jpg" alt="Woman wearing a teal dress" fill preload sizes="(min-width: 1024px) 400px, 100vw" className="object-cover object-top" />
          {pick ? (
          <Link
            href={`/product/${pick.id}`}
            className="absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-2xl bg-white/90 p-2 text-left text-brand-red backdrop-blur"
          >
            <span className="relative size-12 shrink-0 overflow-hidden rounded-xl">
              <SlideImage src={pick.image} alt="" className="h-full w-full object-cover" />
            </span>
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block text-[11px] font-medium">Top best seller</span>
              <span className="block truncate text-sm font-semibold">{pick.name}</span>
              <span className="block text-xs">{formatPrice(pick.price)}</span>
            </span>
            <span className="mr-1 grid size-8 place-items-center rounded-full bg-sky-deep text-white">
              <Icon name="chevron" className="size-4" />
            </span>
          </Link>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-1">
        <Link href="/sale" className="group flex min-h-52 gap-3 overflow-hidden rounded-[32px] bg-brand-red p-3 text-white">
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
        </Link>
        <div className="grid gap-3 sm:gap-4 lg:grid-cols-2">
          {(
            [
              { id: "men" as const, image: "/images/cat-men.jpg", bg: "bg-white" },
              { id: "boys" as const, image: "/images/cat-kids.jpg", bg: "bg-lime-pale" },
            ] as const
          ).map((tile) => {
            const category = browseCategories.find((item) => item.id === tile.id);
            return (
              <Link
                key={tile.id}
                href={`/category/${tile.id}`}
                className={`group flex items-center gap-3 overflow-hidden rounded-[24px] p-2.5 text-left sm:rounded-[28px] sm:p-3 lg:flex-col lg:items-stretch ${tile.bg}`}
              >
                <span className="relative size-12 shrink-0 overflow-hidden rounded-2xl sm:size-20 lg:h-auto lg:min-h-32 lg:w-full lg:flex-1 lg:rounded-[20px]">
                  <Image src={tile.image} alt="" fill sizes="(min-width: 1024px) 240px, 80px" className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.05]" />
                </span>
                <span className="flex flex-1 items-center justify-between gap-1 text-xs font-semibold sm:text-sm lg:flex-none lg:px-1.5">
                  {category?.name ?? tile.id}
                  <Icon name="chevron" className="hidden size-4 sm:block" />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

const tints = ["bg-sky-pale text-sky-dark", "bg-red-pale text-brand-red", "bg-lime-pale text-[#6d7d12]"];

function Categories({
  browseCategories,
  error,
}: {
  browseCategories: Category[];
  error?: string;
}) {
  const [activeId, setActiveId] = useState<string | null>(browseCategories[0]?.id ?? null);
  const active = browseCategories.find((category) => category.id === activeId) ?? browseCategories[0] ?? null;

  if (error) {
    return (
      <section id="categories" className="wrap py-14 lg:py-20">
        <SectionHead title="Shop by category" />
        <p className="text-sm">Could not load categories. {error}</p>
      </section>
    );
  }

  return (
    <section id="categories" className="wrap py-14 lg:py-20">
      <SectionHead title="Shop by category" />
      <ul className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1 lg:mx-0 lg:grid lg:grid-cols-6 lg:gap-y-5 lg:overflow-visible lg:px-0 xl:grid-cols-12">
        {browseCategories.map((category, index) => {
          const on = category.id === active?.id;
          return (
            <li key={category.id} className="w-20 shrink-0 lg:w-auto">
              <button
                type="button"
                aria-pressed={on}
                onClick={() => setActiveId(category.id)}
                className="group flex w-full flex-col items-center gap-2 text-center"
              >
                <span className={`grid size-16 place-items-center rounded-[22px] transition-all duration-200 group-hover:-translate-y-1 lg:size-[72px] ${on ? "bg-white ring-2 ring-sky-deep ring-offset-2 ring-offset-[#f6f0e4]" : tints[index % 3]}`}>
                  <CategoryIllustration id={category.id} className="size-11 lg:size-12" />
                </span>
                <span className={`font-myanmar text-xs leading-snug ${on ? "font-semibold text-sky-dark" : "font-medium"}`}>{category.name}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {active ? (
        <div className="mt-6 flex flex-col gap-4 rounded-[28px] bg-surface p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-2 font-myanmar font-semibold">{active.name}</span>
            {active.subcategories.map((sub) => (
              <Link
                key={sub.id}
                href={`/category/${active.id}?sub=${sub.id}`}
                className="flex h-10 items-center rounded-full bg-white px-4 font-myanmar text-sm font-medium transition-colors hover:bg-sky-deep hover:text-white"
              >
                {sub.name}
              </Link>
            ))}
          </div>
          <Link href={`/category/${active.id}`} className="btn shrink-0 bg-sky-deep text-white hover:bg-sky-dark">
            Shop {active.nameEn} <Icon name="chevron" className="size-4" />
          </Link>
        </div>
      ) : null}
    </section>
  );
}

function BestSelling({ products, browseCategories }: { products: Product[]; browseCategories: Category[] }) {
  const [filter, setFilter] = useState<string | "all">("all");
  const bestSellers = bestSellerProducts(products);
  const lines = browseCategories.filter((category) => (clothingLines as string[]).includes(category.id));
  const tabs = lines.filter((category) => bestSellers.some((product) => product.categoryId === category.id));
  const shown = (filter === "all" ? bestSellers : bestSellers.filter((product) => product.categoryId === filter)).slice(0, 16);
  return (
    <section id="best-selling" className="wrap pb-14 lg:pb-20">
      <SectionHead title="Best selling" href="/best-selling" />
      <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto">
        {[{ id: "all" as const, name: "All", nameEn: "All" }, ...tabs].map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-pressed={filter === tab.id}
            onClick={() => setFilter(tab.id)}
            className={`h-10 shrink-0 rounded-full px-5 text-sm font-medium transition-colors ${filter === tab.id ? "bg-sky-deep text-white" : "bg-white text-sky-deep hover:bg-sky-pale"}`}
          >
            {tab.id === "all" ? "All" : tab.name}
          </button>
        ))}
      </div>
      <ProductRow products={shown} />
    </section>
  );
}

function LineSections({ products }: { products: Product[] }) {
  return (
    <>
      {homeLines.map((line) => {
        const items = productsInCategory(products, line.id);
        return (
          <section key={line.id} id={`line-${line.id}`} className="wrap pb-14 lg:pb-20">
            <SectionHead title={line.title} href={`/category/${line.id}`} />
            <ProductRow products={items} />
          </section>
        );
      })}
    </>
  );
}

function SaleItems({ products }: { products: Product[] }) {
  const saleItems = saleProducts(products);
  const maxOff = saleItems.length ? Math.max(...saleItems.map(discountOf)) : 0;
  const featured = saleItems.slice(0, 4);
  return (
    <section id="sale" className="wrap pb-14 lg:pb-20">
      <div className="rounded-[36px] bg-white p-3 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 px-2 pt-2 sm:pt-0">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-bold tracking-tight sm:text-[2rem]">Sale items</h2>
            <span className="rounded-full bg-brand-red px-3 py-1 text-xs font-semibold text-white">Up to {maxOff}% off</span>
          </div>
          <Link href="/sale" className="flex h-10 items-center gap-1 rounded-full bg-[#f6f0e4] px-4 text-sm font-medium text-sky-deep transition-colors hover:bg-sky-deep hover:text-white">
            View all <Icon name="chevron" className="size-4" />
          </Link>
        </div>
        <ProductRow products={featured} />
      </div>
    </section>
  );
}

export function HomeContent({
  browseCategories,
  categoryError,
  products,
}: {
  browseCategories: Category[];
  categoryError?: string;
  products: Product[];
}) {
  return (
    <main id="main">
      <Hero products={products} browseCategories={browseCategories} />
      <Categories browseCategories={browseCategories} error={categoryError} />
      <BestSelling products={products} browseCategories={browseCategories} />
      <LineSections products={products} />
      <SaleItems products={products} />
    </main>
  );
}

