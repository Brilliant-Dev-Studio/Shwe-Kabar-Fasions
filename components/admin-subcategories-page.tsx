"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { AdminConfirmDialog } from "@/components/admin-confirm-dialog";

type Subcategory = { id: string; name: string; sortOrder: number };
type CategoryTree = {
  id: string;
  name: string;
  nameEn: string;
  browse: boolean;
  subcategories: Subcategory[];
};

const fieldClass =
  "w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-sky-deep";

const previewHeaders = {
  "Content-Type": "application/json",
  "x-gw-admin-preview": "1",
};

export function AdminSubcategoriesPage() {
  const [categories, setCategories] = useState<CategoryTree[]>([]);
  const [categoryId, setCategoryId] = useState("");
  const [name, setName] = useState("");
  const [query, setQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [pendingDelete, setPendingDelete] = useState<Subcategory | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/subcategories", { headers: previewHeaders })
      .then(async (response) => {
        const body = (await response.json()) as { categories?: CategoryTree[]; error?: string };
        if (!response.ok) throw new Error(body.error ?? "Could not load subcategories.");
        return body.categories ?? [];
      })
      .then((next) => {
        if (cancelled) return;
        setCategories(next);
        setCategoryId((current) => current || next[0]?.id || "");
        setError("");
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Could not load subcategories.");
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const selected = categories.find((category) => category.id === categoryId) ?? null;
  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!selected) return [];
    if (!needle) return selected.subcategories;
    return selected.subcategories.filter((sub) => sub.name.toLowerCase().includes(needle));
  }, [query, selected]);

  async function onCreate(event: FormEvent) {
    event.preventDefault();
    if (!categoryId || !name.trim()) return;
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/admin/subcategories", {
        method: "POST",
        headers: previewHeaders,
        body: JSON.stringify({ categoryId, name }),
      });
      const body = (await response.json()) as { categories?: CategoryTree[]; error?: string };
      if (!response.ok) throw new Error(body.error ?? "Could not create subcategory.");
      setCategories(body.categories ?? []);
      setName("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create subcategory.");
    } finally {
      setSaving(false);
    }
  }

  async function onRename(id: string) {
    if (!categoryId || !editingName.trim()) return;
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/admin/subcategories", {
        method: "PATCH",
        headers: previewHeaders,
        body: JSON.stringify({ categoryId, id, name: editingName }),
      });
      const body = (await response.json()) as { categories?: CategoryTree[]; error?: string };
      if (!response.ok) throw new Error(body.error ?? "Could not rename subcategory.");
      setCategories(body.categories ?? []);
      setEditingId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not rename subcategory.");
    } finally {
      setSaving(false);
    }
  }

  async function onDelete() {
    if (!categoryId || !pendingDelete) return;
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/admin/subcategories", {
        method: "DELETE",
        headers: previewHeaders,
        body: JSON.stringify({ categoryId, id: pendingDelete.id }),
      });
      const body = (await response.json()) as { categories?: CategoryTree[]; error?: string };
      if (!response.ok) throw new Error(body.error ?? "Could not delete subcategory.");
      setCategories(body.categories ?? []);
      setPendingDelete(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete subcategory.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main id="main" className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <h1 className="text-xl font-bold text-ink">Subcategories</h1>
      <p className="mt-2 mb-6 max-w-2xl text-sm text-muted">
        Create, edit, and delete subcategories under a category. Changes save to the shop database and
        appear in category browsing and shop filters.
      </p>

      <div className="mb-4 grid gap-3 sm:grid-cols-2">
        <label className="text-xs font-semibold text-muted">
          Category
          <select
            className={`${fieldClass} mt-1`}
            value={categoryId}
            onChange={(event) => {
              setCategoryId(event.target.value);
              setEditingId(null);
            }}
          >
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.nameEn} · {category.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-semibold text-muted">
          Search
          <input
            className={`${fieldClass} mt-1`}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search subcategories…"
          />
        </label>
      </div>

      <form onSubmit={onCreate} className="mb-6 flex flex-col gap-2 sm:flex-row">
        <input
          className={fieldClass}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder={selected ? `New subcategory in ${selected.nameEn}` : "New subcategory name"}
        />
        <button
          type="submit"
          disabled={saving || !categoryId}
          className="shrink-0 rounded-md bg-sky-deep px-4 py-2 text-xs font-semibold tracking-widest text-white uppercase disabled:opacity-60"
        >
          Add subcategory
        </button>
      </form>

      {error ? <p className="mb-4 text-sm text-red-700">{error}</p> : null}
      {loading ? <p className="text-sm text-muted">Loading subcategories…</p> : null}

      {!loading && selected ? (
        <section className="rounded-md border border-line bg-white">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="text-sm font-bold tracking-wide text-ink uppercase">
              {selected.nameEn} subcategories
            </h2>
            <span className="text-xs text-muted">{selected.subcategories.length}</span>
          </div>
          <ul className="divide-y divide-line">
            {visible.map((sub) => (
              <li key={sub.id} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                {editingId === sub.id ? (
                  <input
                    className={fieldClass}
                    value={editingName}
                    onChange={(event) => setEditingName(event.target.value)}
                    placeholder="Subcategory name"
                    autoFocus
                  />
                ) : (
                  <div>
                    <p className="font-medium text-ink">{sub.name}</p>
                    <p className="text-xs text-muted">ID {sub.id}</p>
                  </div>
                )}
                <div className="flex gap-2">
                  {editingId === sub.id ? (
                    <>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => onRename(sub.id)}
                        className="rounded-md bg-sky-deep px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-md border border-line px-3 py-1.5 text-xs"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(sub.id);
                          setEditingName(sub.name);
                        }}
                        className="rounded-md border border-line px-3 py-1.5 text-xs"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDelete(sub)}
                        className="rounded-md border border-line px-3 py-1.5 text-xs"
                      >
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </li>
            ))}
            {visible.length === 0 ? (
              <li className="px-4 py-8 text-center text-sm text-muted">
                {query.trim() ? "No subcategories match your search." : "No subcategories in this category yet."}
              </li>
            ) : null}
          </ul>
        </section>
      ) : null}

      <p className="mt-4 text-sm text-muted">
        Main category names stay on the{" "}
        <Link href="/admin/categories" className="font-medium text-sky-deep hover:underline">
          Categories
        </Link>{" "}
        page.
      </p>

      <AdminConfirmDialog
        open={!!pendingDelete}
        title="Delete this subcategory?"
        description={
          pendingDelete
            ? `"${pendingDelete.name}" will be removed from the shop category lists and filters.`
            : undefined
        }
        onConfirm={onDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </main>
  );
}
