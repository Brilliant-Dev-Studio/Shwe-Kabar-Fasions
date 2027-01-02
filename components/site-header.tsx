"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CategoryIllustration } from "@/components/category-illustration";
import { Icon } from "@/components/icons";
import { useStore } from "@/components/store-context";
import { categories, clothingLines, formatPrice, searchProducts, type Category } from "@/lib/catalog";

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
  const suggestions = query.trim() ? searchProducts(query).slice(0, 6) : [];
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

function MegaMenu({ onPick }: { onPick: () => void }) {
  const lines = categories.filter((category) => clothingLines.includes(category.id));
  return (
    <div className="wrap absolute inset-x-0 top-full pt-2">
      <div className="overflow-hidden rounded-[28px] bg-white shadow-[0_20px_60px_-20px_rgb(22_35_46/0.3)] ring-1 ring-line">
        <div className="grid max-h-[75svh] grid-cols-5 overflow-y-auto">
          {lines.map((category, index) => (
            <div
              key={category.id}
              className={`flex min-h-[280px] flex-col px-5 py-5 ${index > 0 ? "border-l border-line" : ""}`}
            >
              <Link
                href={`/category/${category.id}`}
                onClick={onPick}
                className="flex items-center gap-3 rounded-2xl p-1 text-left hover:bg-[#f6f0e4]"
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[#f6f0e4]">
                  <CategoryIllustration id={category.id} className="size-9" />
                </span>
                <span className="min-w-0">
                  <span className="block font-myanmar text-[15px] leading-snug font-semibold whitespace-nowrap text-sky-deep">
                    {category.name}
                  </span>
                  <span className="mt-0.5 block text-xs font-medium text-sky-deep/80">
                    {category.nameEn}
                  </span>
                </span>
              </Link>
              <ul className="mt-4 flex flex-1 flex-col gap-1">
                {category.subcategories.map((sub) => (
                  <li key={sub.id}>
                    <Link
                      href={`/category/${category.id}?sub=${sub.id}`}
                      onClick={onPick}
                      className="flex h-9 items-center rounded-xl px-3 text-[13px] whitespace-nowrap text-sky-deep hover:bg-sky-pale hover:text-sky-dark"
                    >
                      {sub.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function MobileMenu({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<"main" | "categories">("categories");
  const [open, setOpen] = useState<Category | null>(null);
  const row = "flex w-full items-center gap-4 px-5 py-2.5 text-left text-[15px] text-sky-deep";
  const lines = categories.filter((category) => clothingLines.includes(category.id));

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
            onClick={() => {
              setTab(item);
              setOpen(null);
            }}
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
            <Link href="/cart" className={row} onClick={onClose}>Cart</Link>
          </>
        )}
        {tab === "categories" && !open &&
          lines.map((category) => (
            <button key={category.id} type="button" onClick={() => setOpen(category)} className={row}>
              <span className="grid size-10 place-items-center rounded-2xl bg-white">
                <CategoryIllustration id={category.id} className="size-8" />
              </span>
              <span className="flex-1">
                {category.name} · {category.nameEn}
              </span>
              <Icon name="chevron" className="size-4" />
            </button>
          ))}
        {tab === "categories" && open && (
          <div>
            <button type="button" onClick={() => setOpen(null)} className={`${row} font-semibold`}>
              <Icon name="back" className="size-4" /> {open.name}
            </button>
            <Link href={`/category/${open.id}`} className={row} onClick={onClose}>
              အားလုံးကြည့်ရန်
            </Link>
            {open.subcategories.map((sub) => (
              <Link
                key={sub.id}
                href={`/category/${open.id}?sub=${sub.id}`}
                className={row}
                onClick={onClose}
              >
                {sub.name}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function SiteHeader() {
  const { cart, setCartOpen, wishlist } = useStore();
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
          <MegaMenu onPick={() => setMegaOpen(false)} />
        </div>
      )}
      {mobileOpen && <MobileMenu onClose={() => setMobileOpen(false)} />}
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
