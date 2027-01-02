"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useRef, useState } from "react";
import { CustomerAvatar } from "@/components/customer-avatar";
import { useCustomer, type Customer } from "@/components/customer-context";
import { OrderHistory } from "@/components/order-history";
import { ProductImage } from "@/components/product-card";
import { useStore, type CartLine } from "@/components/store-context";
import { formatPrice, getProduct } from "@/lib/catalog";

async function compressAvatar(file: File) {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read that image."));
    reader.readAsDataURL(file);
  });
  const image = document.createElement("img");
  await new Promise<void>((resolve, reject) => {
    image.onload = () => resolve();
    image.onerror = () => reject(new Error("Could not read that image."));
    image.src = dataUrl;
  });
  const max = 320;
  const scale = Math.min(1, max / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext("2d");
  if (!context) return dataUrl;
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.84);
}

function AccountDetails({ customer, refresh }: { customer: Customer; refresh: () => Promise<Customer | null> }) {
  const router = useRouter();
  const { logout } = useCustomer();
  const [name, setName] = useState(customer.name);
  const [phone, setPhone] = useState(customer.phone);
  const [address, setAddress] = useState(customer.address);
  const [pending, setPending] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  async function onPick(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Use a JPG, PNG, or WebP photo.");
      return;
    }
    setPending(true);
    setError("");
    try {
      const avatar = await compressAvatar(file);
      const response = await fetch("/api/account/avatar", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ avatar }),
      });
      const body = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(body.error || "Could not save that photo.");
      await refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save that photo.");
    } finally {
      setPending(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function onSave(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSaved("");
    try {
      const response = await fetch("/api/account/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, address }),
      });
      const body = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(body.error || "Could not save account details.");
      await refresh();
      setSaved("Account details saved.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save account details.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-[28px] bg-white p-6">
      <div className="flex items-center gap-4">
        <CustomerAvatar name={customer.name} email={customer.email} avatar={customer.avatar} size={72} />
        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-ink">{customer.name}</h2>
          <p className="mt-1 truncate text-sm text-muted">{customer.email}</p>
        </div>
      </div>
      <p className="mt-5 text-sm text-ink">
        {customer.googleLinked ? "Google sign-in is linked." : "Signed in with email and password."}
      </p>
      <p className="mt-3 text-sm text-muted">
        About you: {customer.name} shops at Golden World with {customer.email}. Your photo, phone, and delivery
        address are used at checkout.
      </p>
      <form onSubmit={onSave} className="mt-6 space-y-4">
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
            autoComplete="street-address"
            placeholder="Street, township, city"
            rows={3}
            className="mt-1 w-full rounded-[22px] border border-line bg-white px-4 py-3 text-ink placeholder:text-muted"
          />
        </label>
        <button type="submit" disabled={saving} className="btn bg-lime text-ink disabled:opacity-60">
          {saving ? "Saving…" : "Save details"}
        </button>
      </form>
      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          className="btn bg-sky-deep text-white"
          disabled={pending}
          onClick={() => inputRef.current?.click()}
        >
          {pending ? "Saving photo…" : customer.avatar ? "Change photo" : "Upload photo"}
        </button>
        <button
          type="button"
          className="btn border border-line bg-white text-ink"
          onClick={async () => {
            await logout();
            router.push("/login");
          }}
        >
          Sign out
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={(event) => void onPick(event.target.files?.[0])}
      />
      {saved && <p className="mt-3 text-sm text-ink">{saved}</p>}
      {error && <p className="mt-3 text-sm text-brand-red">{error}</p>}
    </section>
  );
}

function previewCartLine(productId: string, qty: number, sizeIndex = 0): CartLine {
  const product = getProduct(productId);
  if (!product) throw new Error(`Preview cart references missing catalog item: ${productId}`);
  return {
    product,
    size: product.sizes[Math.min(sizeIndex, product.sizes.length - 1)] ?? product.sizes[0],
    qty,
  };
}

const previewCartLines: CartLine[] = [
  previewCartLine("white-tee", 2),
  previewCartLine("romper", 1, 1),
  previewCartLine("blanket", 1),
];

function ShoppingPanel({ cart, cartReady }: { cart: CartLine[]; cartReady: boolean }) {
  const preview = cartReady && cart.length === 0;
  const lines = preview ? previewCartLines : cart;

  return (
    <section className="min-w-0 rounded-[28px] bg-white p-6">
      <h2 className="text-lg font-semibold text-ink">Shopping</h2>
      {!cartReady ? (
        <p className="mt-2 text-sm text-muted">Loading your cart…</p>
      ) : (
        <>
          {preview && (
            <div className="mt-3 rounded-2xl bg-surface px-4 py-3 text-sm text-ink">
              <p className="font-semibold">Preview data</p>
              <p className="mt-1 text-muted">These sample cart items are for preview only. They are not in your cart.</p>
            </div>
          )}
          <ul className="mt-4 space-y-3">
            {lines.map((line) => (
              <li key={`${preview ? "preview" : "cart"}-${line.product.id}-${line.size}`} className="flex min-w-0 items-center gap-3">
                <span className="relative size-16 shrink-0 overflow-hidden rounded-2xl bg-surface">
                  <ProductImage product={line.product} sizes="64px" />
                </span>
                <span className="min-w-0 flex-1 text-sm text-ink">
                  <span className="block font-medium">{line.product.name}</span>
                  <span className="mt-0.5 block text-muted">
                    Size {line.size} · Qty {line.qty}
                  </span>
                </span>
                <span className="shrink-0 whitespace-nowrap text-sm font-medium text-ink">{formatPrice(line.product.price * line.qty)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      <Link href="/checkout" className="btn mt-6 bg-lime text-ink">
        Checkout
      </Link>
    </section>
  );
}

export function AccountView() {
  const router = useRouter();
  const { customer, ready, refresh } = useCustomer();
  const { cart, cartReady } = useStore();
  const [tab, setTab] = useState<"account" | "orders">("account");

  useEffect(() => {
    if (ready && !customer) router.replace("/login");
  }, [ready, customer, router]);

  if (!ready || !customer) {
    return (
      <main className="wrap min-h-[70svh] py-10 lg:py-14">
        <p className="text-sm text-muted">Loading account…</p>
      </main>
    );
  }

  return (
    <main className="wrap min-h-[70svh] py-10 lg:py-14">
      <p className="text-sm text-muted">Customer area</p>
      <h1 className="mt-1 text-3xl font-semibold text-ink">My Account</h1>
      <div className="mt-6 grid max-w-md grid-cols-2 rounded-full bg-white p-1" role="tablist" aria-label="Account sections">
        {(
          [
            ["account", "Account"],
            ["orders", "Orders"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`h-10 rounded-full text-sm font-medium ${tab === id ? "bg-sky-deep text-white" : "text-sky-deep"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "account" ? (
        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          <AccountDetails key={customer.id} customer={customer} refresh={refresh} />
          <ShoppingPanel cart={cart} cartReady={cartReady} />
        </div>
      ) : (
        <div className="mt-8">
          <OrderHistory />
        </div>
      )}
    </main>
  );
}
