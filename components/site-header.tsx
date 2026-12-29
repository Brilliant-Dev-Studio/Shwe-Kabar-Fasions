"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { CategoryIcon, Icon } from "@/components/icons";
import { useStore, type Browse } from "@/components/store-context";
import { categories, type Category, type CategoryId } from "@/lib/catalog";

export function Logo() {
  const { setBrowse } = useStore();
  return (
    <button type="button" onClick={() => setBrowse(null)} className="flex shrink-0 items-center gap-2.5 text-left leading-none" aria-label="Golden World home">
      <Image src="/logo-mark.png" alt="" width={545} height={303} sizes="90px" loading="eager" className="h-9 w-auto sm:h-11" />
      <span className="border-l border-line pl-2.5">
        <span className="block text-base leading-snug font-bold text-sky-deep sm:text-lg">ရွှေကမ္ဘာ</span>
        <span className="block text-[11px] leading-snug font-semibold text-brand-red sm:text-xs">အထည်ဆိုင်</span>
      </span>
    </button>
  );
}

function SearchBox({ onDone, autoFocus }: { onDone?: () => void; autoFocus?: boolean }) {
  const { setBrowse } = useStore();
  const [query, setQuery] = useState("");
  return (
    <form
      role="search"
      className="flex h-11 w-full items-center gap-2 rounded-full bg-surface px-4 focus-within:ring-2 focus-within:ring-sky"
      onSubmit={(e) => {
        e.preventDefault();
        if (!query.trim()) return;
        setBrowse({ kind: "search", query: query.trim() });
        onDone?.();
      }}
    >
      <button type="submit" aria-label="Search" className="text-muted">
        <Icon name="search" className="size-[18px]" />
      </button>
      <input
        type="search"
        autoFocus={autoFocus}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search products"
        aria-label="Search products"
        className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted"
      />
    </form>
  );
}

function MegaMenu({ onPick }: { onPick: (id: CategoryId, sub?: string) => void }) {
  return (
    <div className="wrap absolute inset-x-0 top-full">
      <div className="grid max-h-[75svh] grid-cols-6 gap-3 overflow-y-auto rounded-[28px] bg-white p-5 shadow-[0_20px_60px_-20px_rgb(22_35_46/0.3)] ring-1 ring-line">
        {categories.map((c) => (
          <div key={c.id} className="rounded-2xl p-3 transition-colors hover:bg-surface">
            <button type="button" onClick={() => onPick(c.id)} className="flex items-center gap-2 text-left text-sm font-semibold hover:text-sky-dark">
              <CategoryIcon id={c.id} className="size-5 shrink-0 text-sky-deep" />
              {c.name}
            </button>
            <ul className="mt-2 space-y-0.5">
              {c.subcategories.map((s) => (
                <li key={s.id}>
                  <button type="button" onClick={() => onPick(c.id, s.id)} className="text-left text-[13px] text-muted hover:text-sky-dark">
                    {s.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function MobileMenu({ onClose, go }: { onClose: () => void; go: (b: Browse | null) => void }) {
  const [tab, setTab] = useState<"main" | "categories">("categories");
  const [open, setOpen] = useState<Category | null>(null);
  const row = "flex w-full items-center gap-4 px-5 py-2.5 text-left text-[15px]";

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-white lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
      <div className="flex h-16 items-center justify-between px-5">
        <span onClick={onClose}><Logo /></span>
        <button type="button" onClick={onClose} aria-label="Close menu" className="grid size-10 place-items-center rounded-full bg-surface">
          <Icon name="close" />
        </button>
      </div>
      <div className="mx-5 my-3 grid grid-cols-2 rounded-full bg-surface p-1" role="tablist">
        {(["main", "categories"] as const).map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => {
              setTab(t);
              setOpen(null);
            }}
            className={`h-10 rounded-full text-sm font-medium ${tab === t ? "bg-white shadow-sm" : "text-muted"}`}
          >
            {t === "main" ? "Main menu" : "Categories"}
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-y-auto">
        {tab === "main" && (
          <>
            <button type="button" className={row} onClick={() => go(null)}>Home</button>
            <button type="button" className={row} onClick={() => go({ kind: "collection", collection: "all" })}>All products</button>
            <button type="button" className={row} onClick={() => go({ kind: "collection", collection: "best" })}>Best selling</button>
            <button type="button" className={`${row} text-brand-red`} onClick={() => go({ kind: "collection", collection: "sale" })}>Sale items</button>
            <button type="button" className={row} onClick={() => go({ kind: "collection", collection: "saved" })}>Saved items</button>
          </>
        )}
        {tab === "categories" && !open &&
          categories.map((c) => (
            <button key={c.id} type="button" onClick={() => setOpen(c)} className={row}>
              <span className="grid size-10 place-items-center rounded-2xl bg-sky-pale text-sky-deep"><CategoryIcon id={c.id} className="size-5" /></span>
              <span className="flex-1">{c.name}</span>
              <Icon name="chevron" className="size-4 text-muted" />
            </button>
          ))}
        {tab === "categories" && open && (
          <div>
            <button type="button" onClick={() => setOpen(null)} className={`${row} font-semibold`}>
              <Icon name="back" className="size-4" /> {open.name}
            </button>
            <button type="button" className={`${row} text-sky-dark`} onClick={() => go({ kind: "category", categoryId: open.id })}>
              အားလုံးကြည့်ရန်
            </button>
            {open.subcategories.map((s) => (
              <button key={s.id} type="button" className={row} onClick={() => go({ kind: "category", categoryId: open.id, subcategoryId: s.id })}>
                {s.name}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function SiteHeader() {
  const { cart, setCartOpen, wishlist, setBrowse } = useStore();
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const count = cart.reduce((n, l) => n + l.qty, 0);

  useEffect(() => {
    if (!megaOpen && !mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMegaOpen(false);
        setMobileOpen(false);
      }
    };
    const onDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) setMegaOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [megaOpen, mobileOpen]);

  const go = (b: Browse | null) => {
    setMegaOpen(false);
    setMobileOpen(false);
    setBrowse(b);
  };

  const link = "flex h-10 items-center gap-1.5 rounded-full px-4 text-sm font-medium transition-colors hover:bg-white";
  const iconBtn = "relative grid size-10 place-items-center rounded-full bg-surface transition-colors hover:bg-sky-pale";

  return (
    <header ref={headerRef} className="sticky top-0 z-40 py-2">
      <div className="wrap">
        <div className="flex h-16 items-center gap-2 rounded-full bg-white px-3 shadow-[0_8px_30px_-12px_rgb(22_35_46/0.22)] ring-1 ring-line lg:h-[72px] lg:gap-4 lg:px-4">
          <button type="button" onClick={() => setMobileOpen(true)} aria-label="Open menu" aria-expanded={mobileOpen} className={`${iconBtn} lg:hidden`}>
            <Icon name="menu" />
          </button>
          <Logo />
          <nav aria-label="Main" className="mx-auto hidden items-center gap-0.5 rounded-full bg-surface p-1 lg:flex">
            <button type="button" aria-expanded={megaOpen} onClick={() => setMegaOpen((v) => !v)} className={`${link} ${megaOpen ? "bg-white" : ""}`}>
              <Icon name={megaOpen ? "close" : "grid"} className="size-4" /> Categories
            </button>
            <button type="button" onClick={() => go({ kind: "collection", collection: "all" })} className={`${link} hidden xl:flex`}>Shop</button>
            <button type="button" onClick={() => go({ kind: "collection", collection: "best" })} className={link}>Best selling</button>
            <button type="button" onClick={() => go({ kind: "collection", collection: "sale" })} className={`${link} text-brand-red`}>Sale</button>
          </nav>
          <div className="hidden w-56 lg:block xl:w-64">
            <SearchBox />
          </div>
          <div className="ml-auto flex items-center gap-1.5 lg:ml-0">
            <button type="button" onClick={() => setSearchOpen((v) => !v)} aria-label="Toggle search" aria-expanded={searchOpen} className={`${iconBtn} lg:hidden`}>
              <Icon name="search" className="size-[18px]" />
            </button>
            <button type="button" onClick={() => go({ kind: "collection", collection: "saved" })} aria-label={`Saved items, ${wishlist.length}`} className={`${iconBtn} hidden sm:grid`}>
              <Icon name="heart" className="size-[18px]" />
              {wishlist.length > 0 && <Badge n={wishlist.length} />}
            </button>
            <button type="button" onClick={() => setCartOpen(true)} aria-label={`Open cart, ${count} items`} className="relative grid size-10 place-items-center rounded-full bg-sky-deep text-white transition-colors hover:bg-sky-dark">
              <Icon name="cart" className="size-[18px]" />
              {count > 0 && <Badge n={count} />}
            </button>
          </div>
        </div>
      </div>
      {searchOpen && (
        <div className="wrap pt-2 lg:hidden">
          <div className="rounded-full bg-white p-1.5 shadow-lg ring-1 ring-line">
            <SearchBox autoFocus onDone={() => setSearchOpen(false)} />
          </div>
        </div>
      )}
      {megaOpen && (
        <div className="hidden lg:block">
          <MegaMenu onPick={(categoryId, subcategoryId) => go({ kind: "category", categoryId, subcategoryId })} />
        </div>
      )}
      {mobileOpen && <MobileMenu onClose={() => setMobileOpen(false)} go={go} />}
    </header>
  );
}

function Badge({ n }: { n: number }) {
  return <span className="absolute top-0.5 right-0 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-brand-red px-1 text-[10px] font-semibold text-white ring-2 ring-white">{n}</span>;
}
