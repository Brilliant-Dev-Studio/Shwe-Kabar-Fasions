"use client";

import Link from "next/link";
import { useState } from "react";
import { CategoryIllustration } from "@/components/category-illustration";
import { Icon } from "@/components/icons";
import type { Category } from "@/lib/catalog";

export function CategoryBrowser({
  categories,
  onNavigate,
  className,
  error,
}: {
  categories: Category[];
  onNavigate?: () => void;
  className?: string;
  error?: string;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const open = categories.find((category) => category.id === openId) ?? null;
  const row =
    "flex w-full items-center gap-3 px-4 py-3 text-left text-sky-deep hover:bg-[#f6f0e4]";

  if (error) {
    return (
      <p className={`px-4 py-6 text-sm ${className ?? ""}`} data-category-source="error">
        Could not load categories. {error}
      </p>
    );
  }

  if (open && open.subcategories.length > 0) {
    return (
      <div className={className}>
        <button
          type="button"
          onClick={() => setOpenId(null)}
          className={`${row} font-semibold`}
        >
          <Icon name="back" className="size-4" />
          <span className="font-myanmar">{open.name}</span>
        </button>
        <Link href={`/category/${open.id}`} className={row} onClick={onNavigate}>
          အားလုံးကြည့်ရန်
        </Link>
        {open.subcategories.map((sub) => (
          <Link
            key={sub.id}
            href={`/category/${open.id}?sub=${sub.id}`}
            className={row}
            onClick={onNavigate}
          >
            {sub.name}
          </Link>
        ))}
      </div>
    );
  }

  return (
    <ul className={className} data-category-source="database">
      {categories.map((category, index) => {
        const hasSubs = category.subcategories.length > 0;
        const illustration = (
          <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-[#f6f0e4]">
            <CategoryIllustration id={category.id} className="size-8" />
          </span>
        );
        const name = (
          <span className="min-w-0 flex-1 font-myanmar text-[15px] leading-snug font-medium">
            {category.name}
          </span>
        );
        const chevron = <Icon name="chevron" className="size-4 shrink-0" />;

        return (
          <li key={category.id} className={index > 0 ? "border-t border-line" : undefined}>
            {hasSubs ? (
              <div className="flex items-stretch">
                <Link
                  href={`/category/${category.id}`}
                  onClick={onNavigate}
                  className={`${row} min-w-0 flex-1 pr-2`}
                >
                  {illustration}
                  {name}
                </Link>
                <button
                  type="button"
                  aria-label={`${category.name} အမျိုးအစားခွဲများ`}
                  aria-expanded={openId === category.id}
                  onClick={() => setOpenId(category.id)}
                  className="grid w-12 shrink-0 place-items-center text-sky-deep hover:bg-[#f6f0e4]"
                >
                  {chevron}
                </button>
              </div>
            ) : (
              <Link href={`/category/${category.id}`} onClick={onNavigate} className={row}>
                {illustration}
                {name}
                {chevron}
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}
