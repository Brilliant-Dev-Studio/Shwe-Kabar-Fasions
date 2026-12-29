"use client";

import { useEffect } from "react";
import { Icon } from "@/components/icons";
import { ProductImage } from "@/components/product-card";
import { useStore } from "@/components/store-context";
import { formatPrice } from "@/lib/catalog";

export function CartDrawer() {
  const { cart, cartOpen, setCartOpen, changeQty } = useStore();

  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setCartOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [cartOpen, setCartOpen]);

  if (!cartOpen) return null;
  const total = cart.reduce((sum, l) => sum + l.product.price * l.qty, 0);

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Cart">
      <button type="button" aria-label="Close cart" onClick={() => setCartOpen(false)} className="absolute inset-0 bg-black/40" />
      <aside className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-white">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="text-lg font-semibold">Your cart</h2>
          <button type="button" onClick={() => setCartOpen(false)} aria-label="Close cart" className="grid size-9 place-items-center rounded-full bg-surface">
            <Icon name="close" />
          </button>
        </div>
        {cart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
            <Icon name="cart" className="size-12 text-sky" />
            <p>Your cart is empty. Add something you like.</p>
            <button type="button" onClick={() => setCartOpen(false)} className="rounded-full bg-sky-deep px-5 py-2.5 text-sm font-semibold text-white">
              Continue shopping
            </button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-5">
              {cart.map((line, i) => (
                <li key={`${line.product.id}-${line.size}`} className="flex gap-3 py-4">
                  <div className="relative size-20 shrink-0 overflow-hidden rounded-lg">
                    <ProductImage product={line.product} sizes="80px" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{line.product.name}</p>
                    <p className="text-xs text-muted">Size {line.size}</p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="flex items-center rounded-full border border-line text-muted">
                        <button type="button" aria-label={`Decrease ${line.product.name}`} onClick={() => changeQty(i, -1)} className="grid size-7 place-items-center">
                          <Icon name="minus" className="size-3.5" />
                        </button>
                        <span className="w-6 text-center text-sm">{line.qty}</span>
                        <button type="button" aria-label={`Increase ${line.product.name}`} onClick={() => changeQty(i, 1)} className="grid size-7 place-items-center">
                          <Icon name="plus" className="size-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold">{formatPrice(line.product.price * line.qty)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t border-line p-5">
              <div className="flex justify-between font-semibold">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
              <p className="mt-2 text-xs text-muted">Checkout will be available soon.</p>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
