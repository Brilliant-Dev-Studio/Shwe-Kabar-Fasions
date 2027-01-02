"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CategoryBrowser } from "@/components/category-browser";
import { Icon } from "@/components/icons";
import { useStore } from "@/components/store-context";
import { useCustomer } from "@/components/customer-context";
import { useCatalog } from "@/components/catalog-context";
import { useCategories } from "@/components/categories-context";
import { formatPrice, type Category } from "@/lib/catalog";
import { searchCatalog } from "@/lib/storefront-catalog";
import { CategoryIllustration } from "@/components/category-illustration";
import { CustomerAvatar } from "@/components/customer-avatar";

export function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <Link href="/" onClick={onClick} className="flex shrink-0 items-center gap-2.5 text-left leading-none" aria-label="Golden World home">
      <Image src="/logo-mark.png" alt="" width={545} height={303} sizes="90px" loading="eager" className="h-9 w-auto sm:h-11" />
      <span className="border-l border-line pl-2.5">
        <span className="block text-base leading-snug font-bold text-brand-red sm:text-lg">ရွှေကမ္ဘာ</span>
        <span className="block text-[11px] leading-snug font-semibold text-brand-red sm:text-xs">အထည်ဆိုင်</span>
      </span>
    </Link>
  );
}

function SearchBox({ onDone, autoFocus }: { onDone?: () => void; autoFocus?: boolean }) {
  const router = useRouter();
  const boxRef = useRef<HTMLFormElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const { products } = useCatalog();
  const { categories } = useCategories();
  const suggestions = query.trim() ? searchCatalog(products, categories, query).slice(0, 6) : [];
  const showList = open && query.trim().length > 0;

  useEffect(() => {
    if (!showList) return;
    const onDown = (event: PointerEvent) => {
      if (boxRef.current && !boxRef.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [showList]);

  const goToProduct = (id: string) => {
    setOpen(false);
    onDone?.();
    router.push(`/product/${id}`);
  };

  return (
    <form
      ref={boxRef}
      role="search"
      className="relative flex h-11 w-full items-center gap-2 rounded-full bg-white px-4 ring-1 ring-line focus-within:ring-2 focus-within:ring-sky-deep"
      onSubmit={(e) => {
        e.preventDefault();
        if (!query.trim()) return;
        if (showList && suggestions[active]) {
          goToProduct(suggestions[active].id);
          return;
        }
        router.push(`/search?q=${encodeURIComponent(query.trim())}`);
        onDone?.();
      }}
    >
      <button type="submit" aria-label="Search" className="text-sky-deep">
        <Icon name="search" className="size-[18px]" />
      </button>
      <input
        type="search"
        role="combobox"
        autoFocus={autoFocus}
        value={query}
        autoComplete="off"
        aria-autocomplete="list"
        aria-expanded={showList}
        aria-controls="search-suggestions"
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
          setActive(0);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (!showList || suggestions.length === 0) return;
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setActive((index) => (index + 1) % suggestions.length);
          }
          if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((index) => (index - 1 + suggestions.length) % suggestions.length);
          }
          if (e.key === "Escape") setOpen(false);
        }}
        placeholder="Search products"
        aria-label="Search products"
        className="min-w-0 flex-1 appearance-none bg-transparent text-sm text-brand-red outline-none ring-0 placeholder:text-brand-red/50 focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0"
      />
      {showList && (
        <ul
          id="search-suggestions"
          role="listbox"
          className="absolute top-[calc(100%+8px)] right-0 z-50 max-h-80 w-[min(22rem,calc(100vw-2rem))] overflow-y-auto rounded-[22px] bg-white p-2 shadow-[0_20px_60px_-20px_rgb(22_35_46/0.3)] ring-1 ring-line"
        >
          {suggestions.length ? (
            suggestions.map((product, index) => (
              <li key={product.id} role="option" aria-selected={index === active}>
                <Link
                  href={`/product/${product.id}`}
                  onClick={() => {
                    setOpen(false);
                    onDone?.();
                  }}
                  className={`flex items-center gap-3 rounded-2xl p-2 text-left ${index === active ? "bg-sky-pale" : "hover:bg-[#f6f0e4]"}`}
                >
                  <span className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-[#f6f0e4]">
                    <Image src={product.image} alt="" fill sizes="48px" className="object-cover" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-brand-red">{product.name}</span>
                    <span className="block truncate font-myanmar text-xs">{product.nameMy}</span>
                  </span>
                  <span className="shrink-0 text-xs font-bold text-brand-red">{formatPrice(product.price)}</span>
                </Link>
              </li>
            ))
          ) : (
            <li className="px-3 py-3 text-sm">No matching products.</li>
          )}
        </ul>
      )}
    </form>
  );
}

function CategoryPanel({
  categories,
  error,
  onPick,
}: {
  categories: Category[];
  error?: string;
  onPick: () => void;
}) {
  const router = useRouter();
  const browse = categories.filter((category) => category.id !== "adult");
  const [selectedId, setSelectedId] = useState(browse[0]?.id ?? null);
  const selected = browse.find((category) => category.id === selectedId) ?? browse[0] ?? null;

  if (error) {
    return (
      <div className="wrap absolute inset-x-0 top-full pt-3">
        <div className="mx-auto w-[min(44rem,100%)] rounded-[28px] bg-white px-5 py-4 text-sm text-brand-red shadow-[0_18px_50px_-24px_rgb(22_35_46/0.35)] ring-1 ring-line">
          Could not load categories. {error}
        </div>
      </div>
    );
  }

  return (
    <div className="wrap absolute inset-x-0 top-full pt-3">
      <div className="mx-auto grid w-[min(44rem,100%)] overflow-hidden rounded-[28px] bg-white shadow-[0_18px_50px_-24px_rgb(22_35_46/0.35)] ring-1 ring-line lg:grid-cols-[1.35fr_0.9fr]">
        <div className="bg-[#f6f0e4]/70 p-3">
          <p className="px-2 pb-2 text-[11px] font-semibold tracking-[0.14em] text-sky-deep uppercase">
            Categories
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {browse.map((category) => {
              const on = category.id === selected?.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    if (category.subcategories.length === 0) {
                      onPick();
                      router.push(`/category/${category.id}`);
                      return;
                    }
                    setSelectedId(category.id);
                  }}
                  className={`flex min-w-0 items-center gap-2.5 rounded-2xl px-2.5 py-2 text-left transition-colors ${
                    on
                      ? "bg-white text-brand-red shadow-[0_6px_18px_-12px_rgb(22_35_46/0.35)] ring-1 ring-sky-deep/30"
                      : "text-brand-red hover:bg-white/80"
                  }`}
                >
                  <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${on ? "bg-sky-pale" : "bg-white"}`}>
                    <CategoryIllustration id={category.id} className="size-7" />
                  </span>
                  <span className={`min-w-0 font-myanmar text-[13px] leading-snug ${on ? "font-semibold" : "font-medium"}`}>
                    {category.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex flex-col border-t border-line p-4 lg:border-t-0 lg:border-l">
          {selected ? (
            <>
              <div className="mb-3 flex items-center gap-2.5">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#f6f0e4]">
                  <CategoryIllustration id={selected.id} className="size-7" />
                </span>
                <div className="min-w-0">
                  <p className="font-myanmar text-[15px] leading-snug font-semibold text-brand-red">
                    {selected.name}
                  </p>
                  <p className="text-[11px] font-medium text-sky-deep">{selected.nameEn}</p>
                </div>
              </div>
              <Link
                href={`/category/${selected.id}`}
                onClick={onPick}
                className="mb-2 flex h-9 items-center justify-between rounded-full bg-sky-deep px-3.5 text-sm font-medium text-white hover:bg-sky-dark"
              >
                အားလုံးကြည့်ရန်
                <Icon name="chevron" className="size-4" />
              </Link>
              <div className="flex flex-col">
                {selected.subcategories.map((sub) => (
                  <Link
                    key={sub.id}
                    href={`/category/${selected.id}?sub=${sub.id}`}
                    onClick={onPick}
                    className="flex h-9 items-center justify-between rounded-xl px-2.5 text-sm text-brand-red hover:bg-[#f6f0e4]"
                  >
                    <span className="font-myanmar">{sub.name}</span>
                    <Icon name="chevron" className="size-3.5 text-sky-deep" />
                  </Link>
                ))}
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function MobileMenu({
  categories,
  error,
  onClose,
}: {
  categories: Category[];
  error?: string;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<"main" | "categories">("categories");
  const { customer } = useCustomer();
  const row = "flex w-full items-center gap-4 px-5 py-2.5 text-left text-[15px] text-sky-deep";

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#f6f0e4] lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
      <div className="flex h-16 items-center justify-between px-5">
        <span onClick={onClose}>
          <Logo />
        </span>
        <button type="button" onClick={onClose} aria-label="Close menu" className="grid size-10 place-items-center rounded-full bg-white text-sky-deep">
          <Icon name="close" />
        </button>
      </div>
      <div className="mx-5 my-3 grid grid-cols-2 rounded-full bg-white p-1" role="tablist">
        {(["main", "categories"] as const).map((item) => (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={tab === item}
            onClick={() => setTab(item)}
            className={`h-10 rounded-full text-sm font-medium ${tab === item ? "bg-sky-deep text-white" : "text-sky-deep"}`}
          >
            {item === "main" ? "Main menu" : "Categories"}
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-y-auto">
        {tab === "main" && (
          <>
            <Link href="/" className={row} onClick={onClose}>Home</Link>
            <Link href="/shop" className={row} onClick={onClose}>All products</Link>
            <Link href="/best-selling" className={row} onClick={onClose}>Best selling</Link>
            <Link href="/sale" className={row} onClick={onClose}>Sale items</Link>
            <Link href="/wishlist" className={row} onClick={onClose}>Wishlist</Link>
            <Link href={customer ? "/account" : "/login"} className={row} onClick={onClose}>
              {customer ? <CustomerAvatar name={customer.name} email={customer.email} avatar={customer.avatar} size={28} /> : null}
              {customer ? "My account" : "Sign in"}
            </Link>
            <Link href="/orders" className={row} onClick={onClose}>Orders</Link>
            <Link href="/cart" className={row} onClick={onClose}>Cart</Link>
          </>
        )}
        {tab === "categories" && (
          <div className="mx-4 mb-6 overflow-hidden rounded-[24px] bg-white ring-1 ring-line">
            <CategoryBrowser
              categories={categories.filter((category) => category.id !== "adult")}
              error={error}
              onNavigate={onClose}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export function SiteHeader({
  categories,
  categoryError,
}: {
  categories: Category[];
  categoryError?: string;
}) {
  const { cart, setCartOpen, wishlist } = useStore();
  const { customer } = useCustomer();
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const closeMenus = () => {
    setMegaOpen(false);
    setMobileOpen(false);
    setSearchOpen(false);
  };
  const headerRef = useRef<HTMLElement>(null);
  const count = cart.reduce((n, line) => n + line.qty, 0);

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

  const link = "flex h-10 items-center gap-1.5 rounded-full px-4 text-sm font-medium text-sky-deep transition-colors hover:bg-white";
  const iconBtn = "relative grid size-10 place-items-center rounded-full bg-white text-sky-deep transition-colors hover:bg-sky-pale";

  return (
    <header ref={headerRef} className="sticky top-0 z-40 py-2">
      <div className="wrap">
        <div className="flex h-16 items-center gap-2 rounded-full bg-white px-3 shadow-[0_8px_30px_-12px_rgb(22_35_46/0.22)] ring-1 ring-line lg:h-[72px] lg:gap-4 lg:px-4">
          <button type="button" onClick={() => setMobileOpen(true)} aria-label="Open menu" aria-expanded={mobileOpen} className={`${iconBtn} lg:hidden`}>
            <Icon name="menu" />
          </button>
          <Logo onClick={closeMenus} />
          <nav aria-label="Main" className="mx-auto hidden items-center gap-0.5 rounded-full bg-[#f6f0e4] p-1 lg:flex">
            <button type="button" aria-expanded={megaOpen} onClick={() => setMegaOpen((v) => !v)} className={`${link} ${megaOpen ? "bg-white" : ""}`}>
              <Icon name={megaOpen ? "close" : "grid"} className="size-4" /> Categories
            </button>
            <Link href="/shop" className={`${link} hidden xl:flex`} onClick={closeMenus}>Shop</Link>
            <Link href="/best-selling" className={link} onClick={closeMenus}>Best selling</Link>
            <Link href="/sale" className={link} onClick={closeMenus}>Sale</Link>
          </nav>
          <div className="hidden w-56 lg:block xl:w-64">
            <SearchBox />
          </div>
          <div className="ml-auto flex items-center gap-1.5 lg:ml-0">
            <button type="button" onClick={() => setSearchOpen((v) => !v)} aria-label="Toggle search" aria-expanded={searchOpen} className={`${iconBtn} lg:hidden`}>
              <Icon name="search" className="size-[18px]" />
            </button>
            <Link href="/wishlist" aria-label={`Wishlist, ${wishlist.length}`} className={iconBtn} onClick={closeMenus}>
              <Icon name="heart" className="size-[18px]" />
              {wishlist.length > 0 && <Badge n={wishlist.length} />}
            </Link>
            <Link
              href={customer ? "/account" : "/login"}
              aria-label={customer ? "My account" : "Sign in"}
              className={customer ? "relative grid size-10 place-items-center overflow-hidden rounded-full bg-white ring-1 ring-line" : iconBtn}
              onClick={closeMenus}
            >
              {customer ? (
                <CustomerAvatar name={customer.name} email={customer.email} avatar={customer.avatar} size={40} />
              ) : (
                <Icon name="user" className="size-[18px]" />
              )}
            </Link>
            <Link href="/cart" aria-label={`Cart, ${count} items`} className="relative grid size-10 place-items-center rounded-full bg-sky-deep text-white transition-colors hover:bg-sky-dark" onClick={closeMenus}>
              <Icon name="cart" className="size-[18px]" />
              {count > 0 && <Badge n={count} />}
            </Link>
            <button type="button" onClick={() => setCartOpen(true)} aria-label={`Open cart drawer, ${count} items`} className="sr-only">
              Open cart drawer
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
          <CategoryPanel categories={categories} error={categoryError} onPick={() => setMegaOpen(false)} />
        </div>
      )}
      {mobileOpen && (
        <MobileMenu
          categories={categories}
          error={categoryError}
          onClose={() => setMobileOpen(false)}
        />
      )}
    </header>
  );
}

function Badge({ n }: { n: number }) {
  return (
    <span className="absolute top-0.5 right-0 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-brand-red px-1 text-[10px] font-semibold text-white ring-2 ring-white">
      {n}
    </span>
  );
}
