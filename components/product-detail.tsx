"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState, type MouseEvent } from "react";
import { Icon } from "@/components/icons";
import { ProductCard } from "@/components/product-card";
import { useCategories } from "@/components/categories-context";
import { useStore } from "@/components/store-context";
import {
  discountOf,
  formatPrice,
  galleryFor,
  stockFor,
  type Product,
} from "@/lib/catalog";

function DetailImage({ src, alt, className, style }: { src: string; alt: string; className?: string; style?: React.CSSProperties }) {
  if (src.startsWith("data:") || src.startsWith("blob:")) {
    // Admin preview uploads stay in the database as data URLs.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} className={`absolute inset-0 h-full w-full ${className ?? ""}`} style={style} />;
  }
  return <Image src={src} alt={alt} fill sizes="(min-width: 1024px) 45vw, 100vw" className={className} style={style} preload />;
}

function sizeRangeLabel(sizes: string[]) {
  if (sizes.length === 0) return "—";
  if (sizes.length === 1) return sizes[0];
  return `${sizes[0]} – ${sizes[sizes.length - 1]}`;
}

export function ProductDetail({ product, related = [] }: { product: Product; related?: Product[] }) {
  const { addToCart, toggleWish, wishlist, setCartOpen } = useStore();
  const { categories } = useCategories();
  const [size, setSize] = useState(product.sizes[0]);
  const [color, setColor] = useState(product.colors[0]?.name ?? "");
  const [qty, setQty] = useState(1);
  const [active, setActive] = useState(0);
  const [added, setAdded] = useState(false);
  const [hoverZoom, setHoverZoom] = useState(false);
  const [clickZoom, setClickZoom] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  const category = categories.find((item) => item.id === product.categoryId);
  const discount = discountOf(product);
  const wished = wishlist.includes(product.id);
  const gallery = useMemo(() => galleryFor(product, size), [product, size]);
  const stock = stockFor(product, size);
  const current = gallery[Math.min(active, gallery.length - 1)] ?? product.image;
  const reviewCount: number = 0;
  const sizeRange = sizeRangeLabel(product.sizes);
  const productCode = `${product.sku}-${size.replace(/\s+/g, "").toUpperCase()}`;

  const chooseSize = (option: string) => {
    setSize(option);
    setActive(0);
    setQty(1);
    setClickZoom(false);
    setHoverZoom(false);
  };

  const moveZoom = (event: MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    setOrigin(`${x}% ${y}%`);
  };

  const addCurrentToCart = () => {
    addToCart(product, size, qty);
    setAdded(true);
    setCartOpen(true);
  };

  return (
    <main className="wrap py-6 lg:py-14">
      <Link href={category ? `/category/${category.id}` : "/shop"} className="text-sm text-sky-deep">
        {category ? `${category.name} · ${category.nameEn}` : "Shop"}
      </Link>
      <div className="mt-4 grid items-start gap-6 lg:mt-6 lg:grid-cols-[minmax(0,45%)_minmax(0,1fr)] lg:gap-8">
        <div className="mx-auto w-full lg:mx-0">
          <button
            type="button"
            aria-label={clickZoom ? "Close image zoom" : "Zoom product image"}
            aria-pressed={clickZoom || hoverZoom}
            onClick={() => setClickZoom((value) => !value)}
            onMouseEnter={() => setHoverZoom(true)}
            onMouseLeave={() => setHoverZoom(false)}
            onMouseMove={moveZoom}
            className="relative block aspect-[4/5] w-full cursor-zoom-in overflow-hidden rounded-[28px] bg-white"
          >
            <DetailImage
              key={current}
              src={current}
              alt={`${product.name} in size ${size}`}
              className="object-cover transition-transform duration-150"
              style={{
                transform: hoverZoom || clickZoom ? "scale(1.85)" : "scale(1)",
                transformOrigin: origin,
              }}
            />
            {discount > 0 ? (
              <span className="absolute top-4 left-4 rounded-full bg-brand-red px-3 py-1 text-sm font-semibold text-white">
                -{discount}%
              </span>
            ) : null}
          </button>
          <div className="mt-3 grid grid-cols-4 gap-2">
            {gallery.map((src, index) => (
              <button
                key={src}
                type="button"
                aria-label={`View image ${index + 1} for size ${size}`}
                aria-pressed={index === active}
                onClick={() => {
                  setActive(index);
                  setClickZoom(false);
                  setHoverZoom(false);
                }}
                className={`relative aspect-square overflow-hidden rounded-2xl bg-white ring-2 ${
                  index === active ? "ring-sky-deep" : "ring-transparent"
                }`}
              >
                <DetailImage src={src} alt="" className="object-cover" />
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="text-sm">
            {category?.name} · {category?.nameEn}
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{product.name}</h1>
          <p className="mt-1 font-myanmar text-xl">{product.nameMy}</p>
          <p className="mt-3 text-sm">
            Customer reviews · {reviewCount} {reviewCount === 1 ? "review" : "reviews"}
          </p>
          <p className="mt-4 text-2xl font-bold">
            {formatPrice(product.price)}
            {product.compareAt ? (
              <s className="ml-3 text-base font-medium opacity-70">{formatPrice(product.compareAt)}</s>
            ) : null}
          </p>
          {discount > 0 ? <p className="mt-1 text-sm">Save {discount}% · Sale price</p> : null}

          <dl className="mt-5 grid gap-3 rounded-[24px] bg-white p-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="font-semibold">Category</dt>
              <dd>
                {category ? (
                  <Link href={`/category/${category.id}`} className="text-sky-deep">
                    {category.name} · {category.nameEn}
                  </Link>
                ) : (
                  "Shop"
                )}
              </dd>
            </div>
            <div>
              <dt className="font-semibold">Size range</dt>
              <dd>{sizeRange}</dd>
            </div>
            <div>
              <dt className="font-semibold">Product code / SKU</dt>
              <dd>{productCode}</dd>
            </div>
            <div>
              <dt className="font-semibold">Availability</dt>
              <dd>
                {stock > 0 ? `${stock} in stock for size ${size}` : "Out of stock"}
              </dd>
            </div>
          </dl>

          <p className="mt-5 max-w-xl">{product.description}</p>

          {product.colors.length > 0 ? (
            <>
              <p className="mt-6 text-sm font-semibold">Color · {color}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.colors.map((option) => (
                  <button
                    key={option.name}
                    type="button"
                    aria-pressed={color === option.name}
                    aria-label={option.name}
                    onClick={() => setColor(option.name)}
                    className={`flex h-10 items-center gap-2 rounded-full px-3 text-sm ${
                      color === option.name ? "bg-sky-deep text-white" : "bg-white text-sky-deep"
                    }`}
                  >
                    <span className="size-4 rounded-full ring-1 ring-line" style={{ background: option.value }} />
                    {option.name}
                  </button>
                ))}
              </div>
            </>
          ) : null}

          <p className="mt-6 text-sm font-semibold">Size</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {product.sizes.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={size === option}
                onClick={() => chooseSize(option)}
                className={`h-10 rounded-full px-4 text-sm font-medium ${
                  size === option ? "bg-sky-deep text-white" : "bg-white text-sky-deep"
                }`}
              >
                {option}
              </button>
            ))}
          </div>

          <p className="mt-6 text-sm font-semibold">Quantity</p>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex h-12 w-36 items-center justify-between rounded-full bg-white px-2">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQty((value) => Math.max(1, value - 1))}
                className="grid size-8 place-items-center text-sky-deep"
              >
                <Icon name="minus" className="size-4" />
              </button>
              <span className="text-sm font-semibold">{qty}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQty((value) => Math.min(stock, value + 1))}
                className="grid size-8 place-items-center text-sky-deep"
              >
                <Icon name="plus" className="size-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={addCurrentToCart}
              disabled={stock <= 0}
              className="btn h-12 w-full bg-lime text-ink hover:bg-white disabled:opacity-50 sm:min-w-52 sm:flex-1"
            >
              {stock <= 0 ? "Out of stock" : added ? "Added to cart" : "Add to cart"}
            </button>
            <button
              type="button"
              onClick={() => toggleWish(product.id)}
              aria-pressed={wished}
              className="btn h-12 w-full bg-white text-sky-deep sm:w-auto"
            >
              <Icon name="heart" className={wished ? "size-4 text-brand-red" : "size-4"} filled={wished} />
              {wished ? "Saved" : "Wishlist"}
            </button>
          </div>

          <dl className="mt-8 grid gap-3 rounded-[24px] bg-white p-5 text-sm sm:grid-cols-2">
            <div>
              <dt className="font-semibold">Material</dt>
              <dd>{product.material}</dd>
            </div>
            <div>
              <dt className="font-semibold">Care</dt>
              <dd>{product.care}</dd>
            </div>
          </dl>
        </div>
      </div>

      {related.length > 0 ? (
        <section className="mt-14">
          <h2 className="text-2xl font-bold tracking-tight">Related products</h2>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}

      {clickZoom ? (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-ink/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed product image"
          onClick={() => setClickZoom(false)}
        >
          <div className="relative h-[82vh] w-full max-w-3xl overflow-hidden rounded-[28px] bg-white">
            <DetailImage src={current} alt={`${product.name} zoomed`} className="object-contain" />
          </div>
        </div>
      ) : null}
    </main>
  );
}
