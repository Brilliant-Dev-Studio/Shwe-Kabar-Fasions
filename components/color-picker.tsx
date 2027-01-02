"use client";

import { useEffect, useRef, useState } from "react";

const PRESET_COLORS = [
  "#000000",
  "#ffffff",
  "#6b7280",
  "#dc2626",
  "#ea580c",
  "#d97706",
  "#ca8a04",
  "#65a30d",
  "#16a34a",
  "#059669",
  "#0d9488",
  "#0891b2",
  "#0284c7",
  "#2563eb",
  "#4f46e5",
  "#7c3aed",
  "#9333ea",
  "#c026d3",
  "#db2777",
  "#e11d48",
];

function isHex(value: string) {
  return /^#[0-9a-fA-F]{6}$/.test(value);
}

export function ColorPicker({ value, onChange }: { value: string; onChange: (hex: string) => void }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const swatch = isHex(value) ? value : "#000000";

  useEffect(() => {
    if (!open) return;
    function onOutside(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-label="Pick color"
        className="h-9 w-10 shrink-0 rounded-md border border-line"
        style={{ backgroundColor: swatch }}
      />

      {open ? (
        <div className="absolute left-0 top-full z-20 mt-1 w-44 rounded-md border border-line bg-white p-2.5 shadow-lg">
          <label className="block">
            <span className="sr-only">Color</span>
            <input
              type="color"
              value={swatch}
              onChange={(event) => onChange(event.target.value)}
              className="h-16 w-full cursor-pointer rounded-md border border-line bg-white p-1"
            />
          </label>

          <div className="mt-2.5 grid grid-cols-5 gap-1">
            {PRESET_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => onChange(color)}
                aria-label={color}
                className={`h-5 w-5 rounded-full border ${
                  value.toLowerCase() === color ? "ring-2 ring-sky-deep ring-offset-1" : "border-black/10"
                }`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>

          <div className="mt-3 flex items-center gap-2">
            <span className="h-6 w-6 shrink-0 rounded-md border border-line" style={{ backgroundColor: swatch }} />
            <input
              value={value}
              onChange={(event) => {
                const next = event.target.value.startsWith("#") ? event.target.value : `#${event.target.value}`;
                onChange(next);
              }}
              placeholder="#000000"
              className="w-full rounded-md border border-line px-2 py-1 text-xs outline-none focus:border-sky-deep"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
