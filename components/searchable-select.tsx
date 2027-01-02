"use client";

import { useEffect, useRef, useState } from "react";

export function SearchableSelect({
  id,
  value,
  options,
  onChange,
  placeholder = "Select…",
  error,
}: {
  id?: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  placeholder?: string;
  error?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selected = options.find((option) => option.value === value);
  const filtered =
    query.trim().length === 0
      ? options
      : options.filter((option) => option.label.toLowerCase().includes(query.trim().toLowerCase()));

  useEffect(() => {
    if (!open) return;
    function onOutside(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, [open]);

  useEffect(() => {
    if (open) requestAnimationFrame(() => inputRef.current?.focus());
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        id={id}
        type="button"
        onClick={() => {
          setOpen((current) => {
            const next = !current;
            if (next) setQuery("");
            return next;
          });
        }}
        className={`flex w-full items-center justify-between rounded-md border px-3 py-2 text-left text-sm outline-none transition-colors ${
          error ? "border-brand-red" : "border-line"
        } ${open ? "border-sky-deep" : ""}`}
      >
        <span className={selected ? "text-ink" : "text-muted"}>{selected?.label ?? placeholder}</span>
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className={`h-4 w-4 shrink-0 text-muted transition-transform ${open ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open ? (
        <div className="absolute z-20 mt-1 w-full rounded-md border border-line bg-white shadow-lg">
          <div className="border-b border-line p-2">
            <input
              ref={inputRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search options"
              className="w-full rounded-md border border-line px-2.5 py-1.5 text-sm outline-none focus:border-sky-deep"
            />
          </div>
          <ul className="max-h-56 overflow-y-auto py-1">
            {filtered.map((option) => (
              <li key={option.value}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                  }}
                  className={`block w-full px-3 py-2 text-left text-sm hover:bg-zinc-50 ${
                    option.value === value ? "bg-zinc-50 font-semibold text-sky-deep" : "text-ink"
                  }`}
                >
                  {option.label}
                </button>
              </li>
            ))}
            {filtered.length === 0 ? <li className="px-3 py-2 text-sm text-muted">No matches.</li> : null}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
