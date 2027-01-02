"use client";

import { usePathname } from "next/navigation";

export function Bone({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-2xl bg-[#eadfcb] ${className}`} aria-hidden />;
}

export function ProductCardSkeleton() {
  return (
    <article className="flex h-full flex-col rounded-[24px] bg-white p-2 sm:p-2.5">
      <Bone className="aspect-[4/5] rounded-[18px]" />
      <div className="flex flex-1 flex-col px-1.5 pt-3 pb-1 sm:px-2">
        <Bone className="h-3 w-24 rounded-full" />
        <Bone className="mt-2 h-4 w-4/5 rounded-full" />
        <Bone className="mt-1.5 h-3 w-2/3 rounded-full" />
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <Bone className="h-4 w-20 rounded-full" />
          <Bone className="size-9 rounded-full sm:size-10" />
        </div>
      </div>
    </article>
  );
}

export function ProductGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
      {Array.from({ length: count }, (_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </div>
  );
}

export function ProductRowSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="no-scrollbar flex gap-3 overflow-hidden pb-2 sm:gap-4">
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          className="w-[calc((100%-0.75rem)/2.15)] shrink-0 sm:w-[220px] lg:w-[calc((100%-3rem)/4.15)]"
        >
          <ProductCardSkeleton />
        </div>
      ))}
    </div>
  );
}

function pageSkeleton(pathname: string) {
  if (pathname.startsWith("/admin/login")) return null;
  if (pathname === "/admin") return <AdminDashboardSkeleton />;
  if (pathname.startsWith("/admin")) return <AdminListSkeleton />;
  if (pathname.startsWith("/product/")) return <ProductDetailSkeleton />;
  if (pathname.startsWith("/cart")) return <CartSkeleton />;
  if (pathname.startsWith("/login") || pathname.startsWith("/account") || pathname.startsWith("/orders")) {
    return (
      <main className="wrap min-h-[70svh] py-10 lg:py-14" aria-busy="true" aria-label="Loading account">
        <Bone className="h-4 w-24 rounded-full" />
        <Bone className="mt-4 h-9 w-40 rounded-full" />
        <Bone className="mt-8 h-56 w-full max-w-md rounded-[28px]" />
      </main>
    );
  }
  if (pathname === "/") return <HomeSkeleton />;
  return <ListingSkeleton />;
}

export function StorefrontChromeSkeleton() {
  const pathname = usePathname() || "/";
  const admin = pathname.startsWith("/admin");

  if (admin) {
    return (
      <div className="flex min-h-svh bg-zinc-50">
        <aside className="hidden w-56 shrink-0 border-r border-line bg-white sm:block">
          <div className="flex h-16 items-center border-b border-line px-5">
            <AdminBone className="h-3 w-16" />
          </div>
          <div className="space-y-2 px-3 py-4">
            {Array.from({ length: 4 }, (_, index) => (
              <AdminBone key={index} className="h-9 w-full" />
            ))}
          </div>
        </aside>
        <div className="min-w-0 flex-1">
          <div className="flex h-14 items-center justify-between border-b border-line bg-white px-4 sm:h-16 sm:px-6">
            <AdminBone className="h-8 w-28" />
            <AdminBone className="h-9 w-9 sm:hidden" />
          </div>
          {pageSkeleton(pathname)}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-svh bg-[#f6f0e4]">
      <div className="border-b border-line/70 bg-white/90">
        <div className="wrap flex h-[4.5rem] items-center gap-4">
          <Bone className="h-10 w-28 rounded-full" />
          <Bone className="hidden h-10 flex-1 rounded-full lg:block" />
          <Bone className="ml-auto size-10 rounded-full" />
          <Bone className="size-10 rounded-full" />
        </div>
      </div>
      {pageSkeleton(pathname)}
    </div>
  );
}

export function HomeSkeleton() {
  return (
    <main id="main" aria-busy="true" aria-label="Loading home">
      <section className="wrap grid gap-3 pt-2 sm:gap-4 lg:grid-cols-[1.55fr_1fr]">
        <Bone className="min-h-[280px] rounded-[32px] sm:min-h-[420px]" />
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-1">
          <Bone className="min-h-52 rounded-[32px]" />
          <div className="grid gap-3 sm:gap-4 lg:grid-cols-2">
            <Bone className="min-h-24 rounded-[24px] lg:min-h-40" />
            <Bone className="min-h-24 rounded-[24px] lg:min-h-40" />
          </div>
        </div>
      </section>
      <section className="wrap py-14 lg:py-20">
        <Bone className="mb-6 h-8 w-56 rounded-full" />
        <div className="flex gap-3 overflow-hidden lg:grid lg:grid-cols-6 xl:grid-cols-12">
          {Array.from({ length: 12 }, (_, index) => (
            <div key={index} className="flex w-20 shrink-0 flex-col items-center gap-2 lg:w-auto">
              <Bone className="size-16 rounded-[22px] lg:size-[72px]" />
              <Bone className="h-3 w-14 rounded-full" />
            </div>
          ))}
        </div>
      </section>
      <section className="wrap pb-14 lg:pb-20">
        <Bone className="mb-6 h-8 w-44 rounded-full" />
        <ProductRowSkeleton />
      </section>
    </main>
  );
}

export function ListingSkeleton({ titleWidth = "w-48" }: { titleWidth?: string }) {
  return (
    <main className="wrap min-h-[70svh] py-10 lg:py-14" aria-busy="true" aria-label="Loading products">
      <Bone className="h-4 w-12 rounded-full" />
      <div className="mt-4 flex flex-wrap items-baseline gap-3">
        <Bone className={`h-9 ${titleWidth} rounded-full`} />
        <Bone className="h-4 w-20 rounded-full" />
      </div>
      <div className="mt-6 lg:hidden">
        <Bone className="h-10 w-32 rounded-full" />
      </div>
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[280px_1fr]">
        <aside className="hidden rounded-[28px] bg-white p-5 lg:block">
          <div className="flex items-center justify-between">
            <Bone className="h-6 w-20 rounded-full" />
            <Bone className="h-4 w-12 rounded-full" />
          </div>
          <div className="mt-6 space-y-2">
            {Array.from({ length: 8 }, (_, index) => (
              <div key={index} className="flex items-center gap-2 px-2 py-1.5">
                <Bone className="size-4 rounded-full" />
                <Bone className="size-8 rounded-xl" />
                <Bone className="h-4 flex-1 rounded-full" />
              </div>
            ))}
          </div>
          <Bone className="mt-6 h-4 w-24 rounded-full" />
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Bone className="h-10 rounded-full" />
            <Bone className="h-10 rounded-full" />
          </div>
        </aside>
        <div>
          <div className="mb-4 flex justify-end">
            <Bone className="h-10 w-48 rounded-full" />
          </div>
          <ProductGridSkeleton />
        </div>
      </div>
    </main>
  );
}

export function ProductDetailSkeleton() {
  return (
    <main className="wrap py-6 lg:py-14" aria-busy="true" aria-label="Loading product">
      <Bone className="h-4 w-40 rounded-full" />
      <div className="mt-4 grid items-start gap-6 lg:mt-6 lg:grid-cols-[minmax(0,45%)_minmax(0,1fr)] lg:gap-8">
        <div>
          <Bone className="aspect-[4/5] w-full rounded-[28px]" />
          <div className="mt-3 grid grid-cols-4 gap-2">
            {Array.from({ length: 4 }, (_, index) => (
              <Bone key={index} className="aspect-square rounded-2xl" />
            ))}
          </div>
        </div>
        <div>
          <Bone className="h-4 w-36 rounded-full" />
          <Bone className="mt-3 h-9 w-4/5 rounded-full" />
          <Bone className="mt-2 h-6 w-1/2 rounded-full" />
          <Bone className="mt-4 h-8 w-32 rounded-full" />
          <div className="mt-5 grid gap-3 rounded-[24px] bg-white p-4 sm:grid-cols-2">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index}>
                <Bone className="h-3 w-20 rounded-full" />
                <Bone className="mt-2 h-4 w-28 rounded-full" />
              </div>
            ))}
          </div>
          <Bone className="mt-5 h-16 w-full rounded-2xl" />
          <div className="mt-6 flex flex-wrap gap-2">
            {Array.from({ length: 4 }, (_, index) => (
              <Bone key={index} className="h-10 w-16 rounded-full" />
            ))}
          </div>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Bone className="h-12 w-36 rounded-full" />
            <Bone className="h-12 flex-1 rounded-full" />
            <Bone className="h-12 w-full rounded-full sm:w-32" />
          </div>
        </div>
      </div>
      <section className="mt-14">
        <Bone className="h-8 w-48 rounded-full" />
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <ProductCardSkeleton key={index} />
          ))}
        </div>
      </section>
    </main>
  );
}

export function CartSkeleton() {
  return (
    <main className="wrap min-h-[70svh] py-10 lg:py-14" aria-busy="true" aria-label="Loading cart">
      <Bone className="h-4 w-12 rounded-full" />
      <Bone className="mt-4 h-9 w-28 rounded-full" />
      <Bone className="mt-2 h-5 w-24 rounded-full" />
      <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_0.6fr]">
        <ul className="divide-y divide-line rounded-[28px] bg-white px-5">
          {Array.from({ length: 3 }, (_, index) => (
            <li key={index} className="flex gap-4 py-5">
              <Bone className="size-24 shrink-0 rounded-2xl" />
              <div className="min-w-0 flex-1">
                <Bone className="h-5 w-2/3 rounded-full" />
                <Bone className="mt-2 h-4 w-20 rounded-full" />
                <Bone className="mt-4 h-8 w-40 rounded-full" />
              </div>
            </li>
          ))}
        </ul>
        <aside className="h-fit rounded-[28px] bg-white p-6">
          <Bone className="h-4 w-full rounded-full" />
          <Bone className="mt-4 h-6 w-2/3 rounded-full" />
          <Bone className="mt-6 h-12 w-full rounded-full" />
        </aside>
      </div>
    </main>
  );
}

export function AdminBone({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-zinc-200 ${className}`} aria-hidden />;
}

export function AdminDashboardSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6" aria-busy="true" aria-label="Loading dashboard">
      <AdminBone className="h-7 w-36" />
      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="rounded-md border border-line bg-white p-4">
            <AdminBone className="h-3 w-20" />
            <AdminBone className="mt-2 h-7 w-16" />
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <AdminBone className="h-72 rounded-md" />
        <AdminBone className="h-72 rounded-md" />
      </div>
      <div className="mt-6 rounded-md border border-line bg-white p-5">
        <AdminBone className="h-4 w-32" />
        <div className="mt-4 space-y-3">
          {Array.from({ length: 5 }, (_, index) => (
            <AdminBone key={index} className="h-10 w-full" />
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminListSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6" aria-busy="true" aria-label="Loading list">
      <AdminBone className="h-7 w-28" />
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <AdminBone className="h-10 flex-1" />
        <AdminBone className="h-10 w-full sm:w-48" />
      </div>
      <ul className="mt-4 space-y-3 sm:hidden">
        {Array.from({ length: rows }, (_, index) => (
          <li key={index} className="rounded-md border border-line bg-white p-3">
            <div className="flex gap-3">
              <AdminBone className="h-16 w-16 shrink-0" />
              <div className="flex-1 space-y-2">
                <AdminBone className="h-4 w-3/4" />
                <AdminBone className="h-3 w-1/3" />
                <AdminBone className="h-4 w-1/4" />
              </div>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-4 hidden overflow-hidden rounded-md border border-line bg-white sm:block">
        <div className="border-b border-line bg-zinc-50 px-4 py-3">
          <AdminBone className="h-3 w-40" />
        </div>
        <div className="divide-y divide-line">
          {Array.from({ length: rows }, (_, index) => (
            <div key={index} className="flex items-center gap-3 px-4 py-3">
              <AdminBone className="h-12 w-12 shrink-0" />
              <AdminBone className="h-4 flex-1" />
              <AdminBone className="hidden h-4 w-20 sm:block" />
              <AdminBone className="h-4 w-16" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
