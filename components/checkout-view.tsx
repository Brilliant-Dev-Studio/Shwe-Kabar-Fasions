"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useCustomer, type Customer } from "@/components/customer-context";
import { useStore } from "@/components/store-context";
import { formatPrice } from "@/lib/catalog";

function CheckoutForm({ customer }: { customer: Customer | null }) {
  const { refresh } = useCustomer();
  const [name, setName] = useState(customer?.name ?? "");
  const [phone, setPhone] = useState(customer?.phone ?? "");
  const [address, setAddress] = useState(customer?.address ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");

  async function onSave(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSaved("");
    if (!customer) {
      setSaved("Sign in to save these delivery details to your account.");
      return;
    }
    setSaving(true);
    try {
      const response = await fetch("/api/account/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, address }),
      });
      const body = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(body.error || "Could not save delivery details.");
      await refresh();
      setSaved("Delivery details saved to your account.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save delivery details.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSave} className="rounded-[28px] bg-white p-6">
      <h2 className="text-lg font-semibold text-ink">Delivery details</h2>
      <p className="mt-2 text-sm text-muted">
        {customer
          ? "These fields are filled from your account. You can edit them before saving."
          : "Sign in to prefill these fields from your account."}
      </p>
      {!customer && (
        <Link href="/login" className="mt-3 inline-block text-sm text-sky-deep">
          Sign in
        </Link>
      )}
      <div className="mt-5 space-y-4">
        <label className="block text-sm text-ink">
          Name
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            autoComplete="name"
            placeholder="Your name"
            className="mt-1 h-12 w-full rounded-full border border-line bg-white px-4 text-ink placeholder:text-muted"
          />
        </label>
        <label className="block text-sm text-ink">
          Phone number
          <input
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            required
            autoComplete="tel"
            placeholder="09xxxxxxxxx"
            className="mt-1 h-12 w-full rounded-full border border-line bg-white px-4 text-ink placeholder:text-muted"
          />
        </label>
        <label className="block text-sm text-ink">
          Delivery address
          <textarea
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            required
            autoComplete="street-address"
            placeholder="Street, township, city"
            rows={3}
            className="mt-1 w-full rounded-[22px] border border-line bg-white px-4 py-3 text-ink placeholder:text-muted"
          />
        </label>
      </div>
      <button type="submit" disabled={saving} className="btn mt-6 bg-lime text-ink disabled:opacity-60">
        {saving ? "Saving…" : "Save delivery details"}
      </button>
      <p className="mt-3 text-sm text-muted">Payment is not open yet. Your cart stays saved.</p>
      {saved && <p className="mt-3 text-sm text-ink">{saved}</p>}
      {error && <p className="mt-3 text-sm text-brand-red">{error}</p>}
    </form>
  );
}

export function CheckoutView() {
  const { customer, ready } = useCustomer();
  const { cart, cartReady } = useStore();
  const total = cart.reduce((sum, line) => sum + line.product.price * line.qty, 0);

  if (!ready || !cartReady) {
    return (
      <main className="wrap min-h-[70svh] py-10 lg:py-14">
        <p className="text-sm text-muted">Loading checkout…</p>
      </main>
    );
  }

  return (
    <main className="wrap min-h-[70svh] py-10 lg:py-14">
      <Link href="/cart" className="text-sm text-sky-deep">
        Cart
      </Link>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">Checkout</h1>
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <CheckoutForm key={customer?.id ?? "guest"} customer={customer} />
        <aside className="h-fit rounded-[28px] bg-white p-6">
          <h2 className="text-lg font-semibold text-ink">Order summary</h2>
          {cart.length === 0 ? (
            <p className="mt-3 text-sm text-muted">Your cart is empty.</p>
          ) : (
            <ul className="mt-4 space-y-3 text-sm">
              {cart.map((line) => (
                <li key={`${line.product.id}-${line.size}`} className="flex justify-between gap-3">
                  <span>
                    {line.product.name} · {line.size} × {line.qty}
                  </span>
                  <span className="shrink-0 font-semibold">{formatPrice(line.product.price * line.qty)}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-5 flex justify-between text-lg font-semibold">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>
          <Link href="/shop" className="btn mt-6 w-full border border-line bg-white text-ink">
            Continue shopping
          </Link>
        </aside>
      </div>
    </main>
  );
}
