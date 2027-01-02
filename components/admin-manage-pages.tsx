"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AdminConfirmDialog } from "@/components/admin-confirm-dialog";
import { ProductForm, type FormCategory } from "@/components/admin-product-form";
import {
  useAdminStore,
  type AdminHeroSlide,
  type AdminOrderStatus,
} from "@/lib/admin-store";
import { formatPrice } from "@/lib/catalog";

const fieldClass =
  "w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-sky-deep";
const STATUSES: AdminOrderStatus[] = ["Pending", "Paid", "Packing", "Delivered"];

function readLocalImage(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read that image."));
    reader.readAsDataURL(file);
  });
}

function LocalImage({ src, alt, className }: { src: string; alt: string; className?: string }) {
  if (src.startsWith("data:")) {
    // Preview uploads stay in the browser as data URLs.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} className={className} />;
  }
  return <Image src={src} alt={alt} fill className={className} sizes="320px" />;
}

function categoriesFromStore(
  rows: { id: string; nameEn: string; parentId: string | null }[],
): FormCategory[] {
  return rows
    .filter((category) => !category.parentId)
    .map((category) => ({
      id: category.id,
      name: category.nameEn,
      subcategories: rows
        .filter((row) => row.parentId === category.id)
        .map((row) => ({
          id: row.id.startsWith(`${category.id}-`) ? row.id.slice(category.id.length + 1) : row.id,
          name: row.nameEn,
        })),
    }));
}

export function AdminProductFormPage({ mode }: { mode: "create" | "edit" }) {
  const params = useParams<{ id?: string }>();
  const router = useRouter();
  const store = useAdminStore();
  const existing = mode === "edit" ? store.products.find((product) => product.id === params.id) : undefined;
  const [categories, setCategories] = useState<FormCategory[]>(() => categoriesFromStore(store.categories));
  const [categoryError, setCategoryError] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/subcategories", { headers: { "x-gw-admin-preview": "1" } })
      .then(async (response) => {
        const body = (await response.json()) as {
          categories?: Array<{
            id: string;
            nameEn: string;
            subcategories: Array<{ id: string; name: string }>;
          }>;
          error?: string;
        };
        if (!response.ok) throw new Error(body.error ?? "Could not load categories.");
        if (cancelled) return;
        setCategories(
          (body.categories ?? []).map((category) => ({
            id: category.id,
            name: category.nameEn,
            subcategories: category.subcategories.map((subcategory) => ({
              id: subcategory.id,
              name: subcategory.name,
            })),
          })),
        );
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setCategoryError(error instanceof Error ? error.message : "Could not load categories.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(product: Parameters<typeof store.addProduct>[0]) {
    if (mode === "edit" && existing) await store.updateProduct(existing.id, product);
    else await store.addProduct(product);
    router.push("/admin/items");
  }

  if (mode === "edit" && !existing) {
    return (
      <main className="px-4 py-16 text-center sm:px-6">
        <p className="text-muted">Product not found.</p>
        <Link href="/admin/items" className="mt-4 inline-block text-sm font-medium text-sky-deep">
          ← Back to items
        </Link>
      </main>
    );
  }

  return (
    <main id="main" className="px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center gap-4">
        <Link href="/admin/items" className="text-sm font-medium text-muted hover:text-sky-deep">
          ← Cancel
        </Link>
        <h1 className="text-xl font-bold">{mode === "edit" ? "Edit Product" : "Create Product"}</h1>
      </div>
      {categoryError ? <p className="mb-4 text-sm text-brand-red">{categoryError}</p> : null}
      <ProductForm
        key={existing?.id ?? "new"}
        initialProduct={existing}
        categories={categories}
        submitLabel={mode === "edit" ? "Save Changes" : "Create Product"}
        onAddMainCategory={async (name) => {
          const created = await store.addCategory(name);
          const next = { id: created.id, name: created.nameEn, subcategories: [] };
          setCategories((prev) => [...prev, next]);
          return next;
        }}
        onAddSubcategory={async (categoryId, name) => {
          const response = await fetch("/api/admin/subcategories", {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-gw-admin-preview": "1" },
            body: JSON.stringify({ categoryId, name }),
          });
          const body = (await response.json()) as {
            subcategory?: { id: string; name: string };
            categories?: Array<{
              id: string;
              nameEn: string;
              subcategories: Array<{ id: string; name: string }>;
            }>;
            error?: string;
          };
          if (!response.ok || !body.subcategory) {
            throw new Error(body.error ?? "Could not add that subcategory.");
          }
          if (body.categories) {
            setCategories(
              body.categories.map((category) => ({
                id: category.id,
                name: category.nameEn,
                subcategories: category.subcategories.map((subcategory) => ({
                  id: subcategory.id,
                  name: subcategory.name,
                })),
              })),
            );
          }
          return body.subcategory;
        }}
        onSubmit={handleSubmit}
      />
    </main>
  );
}

export function AdminCategoriesPage() {
  const { categories, products, addCategory, renameCategory, removeCategory } = useAdminStore();
  const [name, setName] = useState("");
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const mains = categories.filter((category) => !category.parentId);
  const needle = query.trim().toLowerCase();

  return (
    <main id="main" className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <h1 className="text-xl font-bold">Categories</h1>
      <p className="mt-1 mb-3 text-sm text-muted">Main categories group the catalog.</p>
      <p className="mb-6 text-sm">
        <Link href="/admin/subcategories" className="font-medium text-sky-deep hover:underline">
          Manage subcategories
        </Link>
      </p>
      <form
        className="mb-4 flex flex-col gap-2 sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault();
          if (!name.trim()) return;
          void addCategory(name.trim());
          setName("");
        }}
      >
        <input className={fieldClass} value={name} onChange={(e) => setName(e.target.value)} placeholder="New main category" />
        <button type="submit" className="rounded-md bg-sky-deep px-4 py-2 text-xs font-semibold text-white uppercase">
          Add
        </button>
      </form>
      <input
        className={`${fieldClass} mb-4`}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search categories…"
      />
      <div className="space-y-3">
        {mains
          .filter((main) => {
            if (!needle) return true;
            const subs = categories.filter((category) => category.parentId === main.id);
            return (
              main.nameEn.toLowerCase().includes(needle) ||
              subs.some((sub) => sub.nameEn.toLowerCase().includes(needle))
            );
          })
          .map((main) => {
            const open = Boolean(needle) || expanded.has(main.id);
            const subs = categories.filter((category) => category.parentId === main.id);
            return (
              <div key={main.id} className="rounded-md border border-line bg-white">
                <div className="flex items-center justify-between gap-3 p-4">
                  <button
                    type="button"
                    className="font-semibold text-ink"
                    onClick={() =>
                      setExpanded((prev) => {
                        const next = new Set(prev);
                        if (next.has(main.id)) next.delete(main.id);
                        else next.add(main.id);
                        return next;
                      })
                    }
                  >
                    {main.nameEn}
                  </button>
                  <div className="flex items-center gap-3 text-xs text-muted">
                    <span>{products.filter((product) => product.categoryId === main.id).length} items</span>
                    <button
                      type="button"
                      onClick={() => {
                        const next = window.prompt("Rename category", main.nameEn);
                        if (next?.trim()) void renameCategory(main.id, next.trim());
                      }}
                    >
                      Rename
                    </button>
                    <button type="button" onClick={() => void removeCategory(main.id)}>
                      Remove
                    </button>
                  </div>
                </div>
                {open ? (
                  <div className="border-t border-line px-4 pb-4">
                    <ul className="divide-y divide-line">
                      {subs.map((sub) => (
                        <li key={sub.id} className="flex items-center justify-between py-2 text-sm">
                          <span>{sub.nameEn}</span>
                          <button type="button" className="text-xs text-muted" onClick={() => void removeCategory(sub.id)}>
                            Remove
                          </button>
                        </li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      className="mt-2 text-xs font-medium text-sky-deep"
                      onClick={() => {
                        const next = window.prompt("Sub-category name");
                        if (next?.trim()) void addCategory(next.trim(), main.id);
                      }}
                    >
                      + Add sub-category
                    </button>
                  </div>
                ) : null}
              </div>
            );
          })}
      </div>
    </main>
  );
}

function ChipList({
  title,
  items,
  onAdd,
  onRemove,
  placeholder,
}: {
  title: string;
  items: string[];
  onAdd: (value: string) => void;
  onRemove: (value: string) => void;
  placeholder: string;
}) {
  const [value, setValue] = useState("");
  return (
    <section className="rounded-md border border-line bg-white p-5">
      <h2 className="mb-4 text-sm font-bold tracking-wide uppercase">{title}</h2>
      <form
        className="mb-4 flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (!value.trim()) return;
          onAdd(value.trim());
          setValue("");
        }}
      >
        <input className={fieldClass} value={value} onChange={(e) => setValue(e.target.value)} placeholder={placeholder} />
        <button type="submit" className="rounded-md bg-sky-deep px-4 py-2 text-xs font-semibold text-white uppercase">
          Add
        </button>
      </form>
      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <span key={item} className="flex items-center gap-2 rounded-md border border-line px-3 py-1.5 text-sm">
            {item}
            <button type="button" onClick={() => onRemove(item)} aria-label={`Remove ${item}`}>
              ✕
            </button>
          </span>
        ))}
      </div>
    </section>
  );
}

export function AdminAttributesPage() {
  const store = useAdminStore();
  const [colorName, setColorName] = useState("");
  const [hex, setHex] = useState("#0090c8");

  return (
    <main id="main" className="mx-auto max-w-2xl space-y-6 px-4 py-8 sm:px-6">
      <h1 className="text-xl font-bold">Attributes</h1>
      <section className="rounded-md border border-line bg-white p-5">
        <h2 className="mb-4 text-sm font-bold tracking-wide uppercase">Colors</h2>
        <form
          className="mb-4 flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (!colorName.trim()) return;
            store.addColor(colorName.trim(), hex);
            setColorName("");
          }}
        >
          <input type="color" value={hex} onChange={(e) => setHex(e.target.value)} className="h-10 w-12 rounded-md border border-line" />
          <input className={fieldClass} value={colorName} onChange={(e) => setColorName(e.target.value)} placeholder="e.g. Sky" />
          <button type="submit" className="rounded-md bg-sky-deep px-4 py-2 text-xs font-semibold text-white uppercase">
            Add
          </button>
        </form>
        <div className="flex flex-wrap gap-2">
          {store.colors.map((color) => (
            <span key={color.name} className="flex items-center gap-2 rounded-md border border-line px-3 py-1.5 text-sm">
              <span className="h-3.5 w-3.5 rounded-full border border-black/10" style={{ backgroundColor: color.value }} />
              {color.name}
              <button type="button" onClick={() => store.removeColor(color.name)}>
                ✕
              </button>
            </span>
          ))}
        </div>
      </section>
      <ChipList title="Sizes" items={store.sizes} onAdd={store.addSize} onRemove={store.removeSize} placeholder="e.g. XL" />
      <ChipList
        title="Materials"
        items={store.materials}
        onAdd={store.addMaterial}
        onRemove={store.removeMaterial}
        placeholder="e.g. Cotton"
      />
    </main>
  );
}

export function AdminDeliveryPage() {
  const store = useAdminStore();
  const [region, setRegion] = useState("");
  const [regionMy, setRegionMy] = useState("");
  const [city, setCity] = useState("");
  const [cityMy, setCityMy] = useState("");
  const [cityRegion, setCityRegion] = useState(store.regions[0]?.name ?? "");
  const [township, setTownship] = useState("");
  const [townshipMy, setTownshipMy] = useState("");
  const [townshipCity, setTownshipCity] = useState(store.cities[0]?.name ?? "");

  return (
    <main id="main" className="mx-auto max-w-2xl space-y-6 px-4 py-8 sm:px-6">
      <h1 className="text-xl font-bold">Delivery Locations</h1>
      <p className="text-sm text-muted">Region → City → Township. Preview locations stay in this browser.</p>
      <section className="rounded-md border border-line bg-white p-5">
        <h2 className="mb-3 text-sm font-bold uppercase">Regions</h2>
        <form
          className="mb-3 flex flex-wrap gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (!region.trim()) return;
            store.addRegion(region.trim(), regionMy.trim());
            setRegion("");
            setRegionMy("");
          }}
        >
          <input className={fieldClass} value={region} onChange={(e) => setRegion(e.target.value)} placeholder="Region, e.g. Mandalay" />
          <input className={fieldClass} value={regionMy} onChange={(e) => setRegionMy(e.target.value)} placeholder="မြန်မာအမည်" />
          <button className="rounded-md bg-sky-deep px-4 py-2 text-xs font-semibold text-white uppercase">Add</button>
        </form>
        <div className="flex flex-wrap gap-2">
          {store.regions.map((item) => (
            <span key={item.name} className="rounded-md border border-line px-3 py-1.5 text-sm">
              {item.name}{" "}
              <button type="button" onClick={() => store.removeRegion(item.name)}>
                ✕
              </button>
            </span>
          ))}
        </div>
      </section>
      <section className="rounded-md border border-line bg-white p-5">
        <h2 className="mb-3 text-sm font-bold uppercase">Cities</h2>
        <form
          className="mb-3 flex flex-wrap gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (!city.trim() || !cityRegion) return;
            store.addCity(city.trim(), cityMy.trim(), cityRegion);
            setCity("");
            setCityMy("");
          }}
        >
          <select className={fieldClass} value={cityRegion} onChange={(e) => setCityRegion(e.target.value)}>
            {store.regions.map((item) => (
              <option key={item.name}>{item.name}</option>
            ))}
          </select>
          <input className={fieldClass} value={city} onChange={(e) => setCity(e.target.value)} placeholder="City, e.g. Mandalay" />
          <input className={fieldClass} value={cityMy} onChange={(e) => setCityMy(e.target.value)} placeholder="မြန်မာအမည်" />
          <button className="rounded-md bg-sky-deep px-4 py-2 text-xs font-semibold text-white uppercase">Add</button>
        </form>
        <div className="flex flex-wrap gap-2">
          {store.cities.map((item) => (
            <span key={item.name} className="rounded-md border border-line px-3 py-1.5 text-sm">
              {item.name}{" "}
              <button type="button" onClick={() => store.removeCity(item.name)}>
                ✕
              </button>
            </span>
          ))}
        </div>
      </section>
      <section className="rounded-md border border-line bg-white p-5">
        <h2 className="mb-3 text-sm font-bold uppercase">Townships</h2>
        <form
          className="mb-3 flex flex-wrap gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (!township.trim() || !townshipCity) return;
            store.addTownship(township.trim(), townshipMy.trim(), townshipCity);
            setTownship("");
            setTownshipMy("");
          }}
        >
          <select className={fieldClass} value={townshipCity} onChange={(e) => setTownshipCity(e.target.value)}>
            {store.cities.map((item) => (
              <option key={item.name}>{item.name}</option>
            ))}
          </select>
          <input className={fieldClass} value={township} onChange={(e) => setTownship(e.target.value)} placeholder="Township, e.g. Chanayethazan" />
          <input
            className={fieldClass}
            value={townshipMy}
            onChange={(e) => setTownshipMy(e.target.value)}
            placeholder="မြန်မာအမည်"
          />
          <button className="rounded-md bg-sky-deep px-4 py-2 text-xs font-semibold text-white uppercase">Add</button>
        </form>
        <div className="flex flex-wrap gap-2">
          {store.townships.map((item) => (
            <span key={item.name} className="rounded-md border border-line px-3 py-1.5 text-sm">
              {item.name}{" "}
              <button type="button" onClick={() => store.removeTownship(item.name)}>
                ✕
              </button>
            </span>
          ))}
        </div>
      </section>
    </main>
  );
}

export function AdminHeroPage() {
  const store = useAdminStore();
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [badge, setBadge] = useState("");
  const [linkUrl, setLinkUrl] = useState("/shop");
  const [image, setImage] = useState(store.products[0]?.image ?? "/logo-mark.png");
  const [editing, setEditing] = useState<AdminHeroSlide | null>(null);
  const [pendingDelete, setPendingDelete] = useState<AdminHeroSlide | null>(null);

  async function onPick(file: File | undefined) {
    if (!file) return;
    setImage(await readLocalImage(file));
  }

  return (
    <main id="main" className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <h1 className="text-xl font-bold">Hero Slides</h1>
      <p className="text-sm text-muted">Preview banners use catalog photos or a local image from this browser.</p>
      <form
        className="space-y-3 rounded-md border border-line bg-white p-5"
        onSubmit={(event) => {
          event.preventDefault();
          if (!title.trim()) return;
          const payload = { image, badge, title: title.trim(), subtitle, linkUrl };
          if (editing) void store.updateSlide(editing.id, payload);
          else void store.addSlide(payload);
          setEditing(null);
          setTitle("");
          setSubtitle("");
          setBadge("");
        }}
      >
        <input type="file" accept="image/*" onChange={(event) => onPick(event.target.files?.[0])} />
        <div className="relative h-32 overflow-hidden rounded-md bg-zinc-100">
          <LocalImage src={image} alt="" className="h-full w-full object-cover" />
        </div>
        <input className={fieldClass} value={badge} onChange={(e) => setBadge(e.target.value)} placeholder="Badge, e.g. New" />
        <input className={fieldClass} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Slide title" />
        <input className={fieldClass} value={subtitle} onChange={(e) => setSubtitle(e.target.value)} placeholder="Slide subtitle" />
        <input className={fieldClass} value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} placeholder="Link, e.g. /shop" />
        <button className="rounded-md bg-sky-deep px-4 py-2 text-xs font-semibold text-white uppercase">
          {editing ? "Save slide" : "Add slide"}
        </button>
      </form>
      <div className="space-y-3">
        {store.slides.map((slide, index) => (
          <div key={slide.id} className="flex gap-4 rounded-md border border-line bg-white p-4">
            <div className="relative h-20 w-32 shrink-0 overflow-hidden rounded-md bg-zinc-100">
              <LocalImage src={slide.image} alt="" className="h-full w-full object-cover" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{slide.title}</p>
              <p className="truncate text-xs text-muted">{slide.subtitle}</p>
            </div>
            <div className="flex flex-col items-end gap-2 text-xs">
              <div className="flex gap-1">
                <button type="button" disabled={index === 0} onClick={() => void store.moveSlide(slide.id, -1)}>
                  ↑
                </button>
                <button
                  type="button"
                  disabled={index === store.slides.length - 1}
                  onClick={() => void store.moveSlide(slide.id, 1)}
                >
                  ↓
                </button>
              </div>
              <button
                type="button"
                className="text-sky-deep"
                onClick={() => {
                  setEditing(slide);
                  setTitle(slide.title);
                  setSubtitle(slide.subtitle);
                  setBadge(slide.badge);
                  setLinkUrl(slide.linkUrl);
                  setImage(slide.image);
                }}
              >
                Edit
              </button>
              <button type="button" onClick={() => setPendingDelete(slide)}>
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
      <AdminConfirmDialog
        open={!!pendingDelete}
        title="Remove this slide?"
        confirmLabel="Remove"
        onConfirm={() => {
          if (pendingDelete) void store.removeSlide(pendingDelete.id);
          setPendingDelete(null);
        }}
        onCancel={() => setPendingDelete(null)}
      />
    </main>
  );
}

export function AdminAdminsPage() {
  const store = useAdminStore();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"admin" | "super_admin">("admin");
  const [error, setError] = useState("");
  const [pendingDelete, setPendingDelete] = useState<{ id: string; username: string } | null>(null);

  return (
    <main id="main" className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <h1 className="mb-6 text-xl font-bold">Admins</h1>
      <form
        className="mb-6 grid gap-3 rounded-md border border-line bg-white p-5 sm:grid-cols-4"
        onSubmit={(event) => {
          event.preventDefault();
          const result = store.addAdmin(username, password, role);
          setError(result ?? "");
          if (!result) {
            setUsername("");
            setPassword("");
          }
        }}
      >
        <input className={fieldClass} value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Username" />
        <input
          className={fieldClass}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password (min 8)"
        />
        <select className={fieldClass} value={role} onChange={(e) => setRole(e.target.value as typeof role)}>
          <option value="admin">Admin</option>
          <option value="super_admin">Owner</option>
        </select>
        <button className="rounded-md bg-sky-deep px-4 py-2 text-xs font-semibold text-white uppercase">Create</button>
        {error ? <p className="text-sm text-red-700 sm:col-span-4">{error}</p> : null}
      </form>
      <div className="overflow-hidden rounded-md border border-line bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-50 text-xs text-muted uppercase">
            <tr>
              <th className="px-4 py-3">Username</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {store.admins.map((admin) => (
              <tr key={admin.id}>
                <td className="px-4 py-3 font-medium">{admin.username}</td>
                <td className="px-4 py-3">{admin.role === "super_admin" ? "Owner" : "Admin"}</td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    className="mr-3 text-xs text-sky-deep"
                    onClick={() => {
                      const next = window.prompt("New password (min 8 characters)");
                      if (next && next.length >= 8) store.resetAdminPassword(admin.id, next);
                    }}
                  >
                    Reset password
                  </button>
                  {admin.role !== "super_admin" ? (
                    <button
                      type="button"
                      className="text-xs text-muted"
                      onClick={() => setPendingDelete({ id: admin.id, username: admin.username })}
                    >
                      Remove
                    </button>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <AdminConfirmDialog
        open={!!pendingDelete}
        title="Remove this admin?"
        description={pendingDelete ? `${pendingDelete.username} will lose preview access.` : undefined}
        confirmLabel="Remove"
        onConfirm={() => {
          if (pendingDelete) store.removeAdmin(pendingDelete.id);
          setPendingDelete(null);
        }}
        onCancel={() => setPendingDelete(null)}
      />
    </main>
  );
}

export function AdminActivityPage() {
  const { activity } = useAdminStore();
  const [query, setQuery] = useState("");
  const [action, setAction] = useState("all");
  const actions = Array.from(new Set(activity.map((entry) => entry.action)));
  const filtered = activity.filter((entry) => {
    if (action !== "all" && entry.action !== action) return false;
    const needle = query.trim().toLowerCase();
    if (!needle) return true;
    return entry.actor.toLowerCase().includes(needle) || entry.targetLabel.toLowerCase().includes(needle);
  });

  return (
    <main id="main" className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <h1 className="text-xl font-bold">Activity Log</h1>
      <p className="mt-1 mb-6 text-sm text-muted">Recent preview admin actions in this browser.</p>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <input className={fieldClass} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search admin or target…" />
        <select className={fieldClass} value={action} onChange={(e) => setAction(e.target.value)}>
          <option value="all">All actions</option>
          {actions.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </div>
      <ul className="divide-y divide-line rounded-md border border-line bg-white">
        {filtered.map((entry) => (
          <li key={entry.id} className="flex flex-wrap items-center gap-2 px-4 py-3 text-sm">
            <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-semibold">{entry.action}</span>
            <span className="font-medium">{entry.actor}</span>
            <span className="text-muted">→ {entry.targetLabel}</span>
            <span className="ml-auto text-xs text-muted">{new Date(entry.createdAt).toLocaleString("en-GB")}</span>
          </li>
        ))}
      </ul>
    </main>
  );
}

export function AdminAccountPage() {
  const store = useAdminStore();
  const owner = store.admins.find((admin) => admin.role === "super_admin");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  return (
    <main id="main" className="mx-auto max-w-lg px-4 py-8 sm:px-6">
      <h1 className="text-xl font-bold">Account</h1>
      <p className="mt-1 mb-6 text-sm text-muted">
        {owner?.username} · Owner preview account
      </p>
      <form
        className="space-y-4 rounded-md border border-line bg-white p-6"
        onSubmit={(event) => {
          event.preventDefault();
          setSuccess(false);
          if (newPassword !== confirmPassword) {
            setError("New passwords don't match.");
            return;
          }
          const result = store.changeOwnerPassword(currentPassword, newPassword);
          setError(result ?? "");
          if (!result) {
            setSuccess(true);
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
          }
        }}
      >
        <h2 className="text-sm font-bold uppercase">Change password</h2>
        <input
          className={fieldClass}
          type="password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          placeholder="Current password"
        />
        <input
          className={fieldClass}
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="New password"
        />
        <input
          className={fieldClass}
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Confirm new password"
        />
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        {success ? <p className="text-sm text-emerald-700">Password updated for this preview.</p> : null}
        <button className="w-full rounded-md bg-sky-deep py-2.5 text-xs font-semibold tracking-widest text-white uppercase">
          Update password
        </button>
      </form>
    </main>
  );
}

export function AdminOrderDetailPage() {
  const params = useParams<{ id: string }>();
  const { orders, updateOrderStatus, attachOrderInvoice } = useAdminStore();
  const order = orders.find((item) => item.id === params.id);

  if (!order) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-muted">Order not found.</p>
        <Link href="/admin/orders" className="mt-4 inline-block text-sm text-sky-deep">
          Back to orders
        </Link>
      </main>
    );
  }

  return (
    <main id="main" className="px-4 py-8 sm:px-6">
      <Link href="/admin/orders" className="mb-4 inline-block text-sm text-muted hover:text-sky-deep">
        ← Back to orders
      </Link>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold">{order.id}</h1>
          <p className="text-xs text-muted">
            {order.customer} · {order.lines.reduce((sum, line) => sum + line.qty, 0)} items
          </p>
        </div>
        <div className="flex flex-wrap gap-1 rounded-md border border-line bg-white p-1">
          {STATUSES.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => updateOrderStatus(order.id, status)}
              className={`rounded px-3 py-1.5 text-xs font-semibold ${
                order.status === status ? "bg-ink text-white" : "text-muted hover:bg-zinc-100"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-6 xl:grid-cols-3">
        <section className="overflow-hidden rounded-md border border-line bg-white xl:col-span-2">
          <h2 className="border-b border-line px-5 py-3 text-sm font-bold uppercase">Items</h2>
          <ul className="divide-y divide-line">
            {order.lines.map((line) => (
              <li key={`${line.productId}-${line.size}`} className="flex items-center gap-3 px-5 py-3">
                <span className="relative h-14 w-14 overflow-hidden rounded-md bg-zinc-100">
                  <Image src={line.image} alt="" fill sizes="56px" className="object-cover" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{line.name}</p>
                  <p className="text-xs text-muted">
                    {[line.color, line.size, line.material].filter(Boolean).join(" / ")}
                  </p>
                </div>
                <p className="text-sm font-medium">{formatPrice(line.price * line.qty)}</p>
              </li>
            ))}
          </ul>
          <div className="flex justify-between border-t border-line bg-zinc-50 px-5 py-4 font-bold">
            <span>Total</span>
            <span>{formatPrice(order.total)}</span>
          </div>
        </section>
        <div className="space-y-6">
          <section className="rounded-md border border-line bg-white p-5 text-sm">
            <h2 className="mb-4 text-sm font-bold uppercase">Customer</h2>
            <p className="font-semibold">{order.customer}</p>
            <p className="mt-2">{order.phone}</p>
            <p>{order.email}</p>
            <p className="mt-2 text-muted">
              {[order.address, order.township, order.city, order.region].filter(Boolean).join(", ")}
            </p>
            <p className="mt-3 text-xs text-muted">Payment method</p>
            <p>{order.paymentMethod}</p>
            {order.notes ? <p className="mt-3 text-muted">{order.notes}</p> : null}
          </section>
          <section className="rounded-md border border-line bg-white p-5">
            <h2 className="mb-3 text-sm font-bold uppercase">Payment invoice</h2>
            <p className="mb-3 text-xs text-muted">Attach a local receipt preview. Files stay in this browser.</p>
            <input
              type="file"
              accept="image/*,.pdf"
              onChange={async (event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                attachOrderInvoice(order.id, await readLocalImage(file), file.name);
              }}
            />
            {order.invoiceDataUrl ? (
              <p className="mt-2 text-sm text-sky-deep">{order.invoiceName}</p>
            ) : (
              <p className="mt-2 text-sm text-muted">No invoice uploaded.</p>
            )}
          </section>
          <Link
            href={`/admin/orders/${order.id}/invoice`}
            className="flex w-full items-center justify-center rounded-md bg-ink py-3 text-xs font-semibold tracking-widest text-white uppercase"
          >
            Generate invoice
          </Link>
        </div>
      </div>
    </main>
  );
}

export function AdminInvoicePage() {
  const params = useParams<{ id: string }>();
  const { orders } = useAdminStore();
  const order = orders.find((item) => item.id === params.id);

  if (!order) {
    return (
      <main className="px-4 py-16 text-center">
        <p className="text-muted">Order not found.</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-zinc-100 py-8 print:bg-white print:py-0">
      <div className="mx-auto mb-4 flex w-full max-w-2xl items-center justify-between px-4 print:hidden">
        <Link href={`/admin/orders/${order.id}`} className="text-sm text-muted">
          ← Back to order
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-md border border-line px-4 py-2 text-xs font-semibold uppercase"
        >
          Print
        </button>
      </div>
      <div className="mx-auto w-full max-w-2xl bg-white p-8 shadow-sm">
        <div className="flex items-start justify-between border-b border-line pb-4">
          <div>
            <p className="text-lg font-bold">Golden World</p>
            <p className="text-xs text-muted">Preview invoice</p>
          </div>
          <div className="text-right">
            <p className="font-bold uppercase">Invoice</p>
            <p className="text-xs text-muted">{order.id}</p>
          </div>
        </div>
        <div className="mt-4 text-sm">
          <p className="font-medium">{order.customer}</p>
          <p className="text-muted">{order.phone}</p>
          <p className="text-muted">
            {[order.address, order.township, order.city, order.region].filter(Boolean).join(", ")}
          </p>
        </div>
        <table className="mt-4 w-full text-left text-sm">
          <thead className="border-b border-line text-xs text-muted uppercase">
            <tr>
              <th className="py-2">Item</th>
              <th className="py-2 text-right">Qty</th>
              <th className="py-2 text-right">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {order.lines.map((line) => (
              <tr key={`${line.productId}-${line.size}`}>
                <td className="py-2">{line.name}</td>
                <td className="py-2 text-right">{line.qty}</td>
                <td className="py-2 text-right">{formatPrice(line.price * line.qty)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-4 flex justify-between border-t border-line pt-4 font-bold">
          <span>Total</span>
          <span>{formatPrice(order.total)}</span>
        </div>
      </div>
    </main>
  );
}
