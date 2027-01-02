"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/icons";
import { useStore } from "@/components/store-context";
import { useCategories } from "@/components/categories-context";
import { discountOf, formatPrice, type Product } from "@/lib/catalog";

export function ProductImage({ product, sizes, className = "" }: { product: Product; sizes: string; className?: string }) {
  if (product.image.startsWith("data:") || product.image.startsWith("blob:")) {
    // Admin preview uploads stay in the database as data URLs.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={product.image} alt={product.name} className={`h-full w-full object-cover ${className}`} />;
  }
  return <Image src={product.image} alt={product.name} fill sizes={sizes} className={`object-cover ${className}`} />;
}

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, wishlist, toggleWish } = useStore();
  const [picking, setPicking] = useState(false);
  const [added, setAdded] = useState(false);
  const discount = discountOf(product);
  const wished = wishlist.includes(product.id);
  const { categories } = useCategories();
  const category = categories.find((item) => item.id === product.categoryId);

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), 1400);
    return () => clearTimeout(timer);
  }, [added]);

  const add = (size: string) => {
    addToCart(product, size);
    setPicking(false);
    setAdded(true);
  };

  return (
    <article className="group flex h-full flex-col rounded-[24px] bg-white p-2 transition-transform duration-200 hover:-translate-y-1 sm:p-2.5">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[18px] bg-[#f6f0e4]">
        <Link href={`/product/${product.id}`} className="absolute inset-0">
          <ProductImage
            product={product}
            sizes="(min-width: 1024px) 280px, (min-width: 640px) 220px, 46vw"
            className="transition-transform duration-500 group-hover:scale-[1.04]"
          />
        </Link>
        {discount > 0 && (
          <span className="absolute top-2.5 left-2.5 rounded-full bg-brand-red px-2.5 py-0.5 text-xs font-semibold text-white">
            -{discount}%
          </span>
        )}
        <button
          type="button"
          onClick={() => toggleWish(product.id)}
          aria-pressed={wished}
          aria-label={`Save ${product.name}`}
          className={`absolute top-2.5 right-2.5 grid size-9 place-items-center rounded-full bg-white/90 backdrop-blur transition-colors ${wished ? "text-brand-red" : "text-sky-deep hover:text-brand-red"}`}
        >
          <Icon name="heart" className="size-[18px]" filled={wished} />
        </button>

        {picking && (
          <div className="absolute inset-x-2 bottom-2 rounded-2xl bg-white p-3 shadow-lg" role="group" aria-label={`Size for ${product.name}`}>
            <div className="mb-2 flex items-center justify-between text-xs font-semibold">
              Choose size
              <button type="button" onClick={() => setPicking(false)} aria-label="Close sizes" className="text-sky-deep">
                <Icon name="close" className="size-4" />
              </button>
            </div>
            <div className="grid grid-cols-4 gap-1">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => add(size)}
                  className="h-8 rounded-full bg-[#f6f0e4] text-xs font-medium text-sky-deep hover:bg-sky-deep hover:text-white"
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col px-1.5 pt-3 pb-1 sm:px-2">
        <p className="text-xs">
          {category?.name} · {category?.nameEn}
        </p>
        <h3 className="truncate text-sm font-semibold">
          <Link href={`/product/${product.id}`}>{product.name}</Link>
        </h3>
        <p className="truncate font-myanmar text-xs">{product.nameMy}</p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <p className="min-w-0 leading-tight">
            {product.compareAt && <s className="block text-[11px] opacity-70">{formatPrice(product.compareAt)}</s>}
            <span className="text-[13px] font-bold sm:text-sm">{formatPrice(product.price)}</span>
          </p>
          <button
            type="button"
            onClick={() => (product.sizes.length === 1 ? add(product.sizes[0]) : setPicking((v) => !v))}
            aria-label={`Add ${product.name} to cart`}
            aria-expanded={product.sizes.length > 1 ? picking : undefined}
            className={`grid size-9 shrink-0 place-items-center rounded-full transition-colors sm:size-10 ${
              added ? "bg-white text-brand-red ring-1 ring-brand-red" : "bg-sky-deep text-white hover:bg-sky-dark"
            }`}
          >
            <Icon name={added ? "check" : "plus"} className="size-[18px]" />
          </button>
        </div>
      </div>
    </article>
  );
}
