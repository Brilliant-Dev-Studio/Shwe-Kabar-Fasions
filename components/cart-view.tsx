"use client";

import Link from "next/link";
import { Icon } from "@/components/icons";
import { ProductImage } from "@/components/product-card";
import { CartSkeleton } from "@/components/skeleton";
import { useStore } from "@/components/store-context";
import { formatPrice } from "@/lib/catalog";

export function CartView() {
  const { cart, changeQty, removeFromCart, ready, cartReady } = useStore();
  const total = cart.reduce((sum, line) => sum + line.product.price * line.qty, 0);

  if (!ready || !cartReady) return <CartSkeleton />;

  return (
    <main className="wrap min-h-[70svh] py-10 lg:py-14">
      <Link href="/" className="text-sm text-sky-deep">
        Home
      </Link>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">Cart</h1>
      <p className="mt-1 font-myanmar">ဈေးခြင်း</p>
      {cart.length === 0 ? (
        <div className="mt-8 rounded-[28px] bg-white px-6 py-16 text-center">
          <Icon name="cart" className="mx-auto size-12 text-sky-deep" />
          <p className="mt-4 font-medium">Your cart is empty. Add something you like.</p>
          <Link href="/shop" className="btn mt-6 bg-lime text-ink">
            Continue shopping
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_0.6fr]">
          <ul className="divide-y divide-line rounded-[28px] bg-white px-5">
            {cart.map((line, index) => (
              <li key={`${line.product.id}-${line.size}`} className="flex gap-4 py-5">
                <Link href={`/product/${line.product.id}`} className="relative size-24 shrink-0 overflow-hidden rounded-2xl">
                  <ProductImage product={line.product} sizes="96px" />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link href={`/product/${line.product.id}`} className="font-semibold">
                    {line.product.name}
                  </Link>
                  <p className="text-sm">Size {line.size}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <div className="flex items-center rounded-full border border-line text-sky-deep">
                      <button type="button" aria-label={`Decrease ${line.product.name}`} onClick={() => changeQty(index, -1)} className="grid size-8 place-items-center">
                        <Icon name="minus" className="size-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm text-brand-red">{line.qty}</span>
                      <button type="button" aria-label={`Increase ${line.product.name}`} onClick={() => changeQty(index, 1)} className="grid size-8 place-items-center">
                        <Icon name="plus" className="size-3.5" />
                      </button>
                    </div>
                    <button type="button" onClick={() => removeFromCart(index)} className="text-sm text-sky-deep">
                      Remove
                    </button>
                    <span className="ml-auto text-sm font-semibold">{line.qty} × {formatPrice(line.product.price)} ={" "}{formatPrice(line.product.price * line.qty)}</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <aside className="h-fit rounded-[28px] bg-white p-6">
            <div className="mb-3 flex justify-between text-sm"><span>Total quantity</span><span>{cart.reduce((sum, line) => sum + line.qty, 0)}</span></div>
            <div className="flex justify-between text-lg font-semibold">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
            <Link href="/checkout" className="btn mt-6 w-full bg-lime text-ink">
              Checkout
            </Link>
            <Link href="/shop" className="mt-3 flex h-12 items-center justify-center text-sm text-sky-deep">
              Continue shopping
            </Link>
          </aside>
        </div>
      )}
    </main>
  );
}
