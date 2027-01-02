"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  categoriesFromTree,
  createAdminCategory,
  createAdminSlide,
  deleteAdminCategory,
  deleteAdminProduct,
  deleteAdminSlide,
  fetchAdminCatalog,
  patchAdminProduct,
  patchAdminSlide,
  renameAdminCategory,
  saveAdminProduct,
} from "@/lib/admin-catalog";
import { previewOrders, type PreviewOrderStatus } from "@/lib/admin-preview";
import { PREVIEW_ADMIN_PASSWORD, PREVIEW_ADMIN_USER } from "@/lib/admin-auth";
import { categories, products, type Product, type ProductColor } from "@/lib/catalog";

export const ADMIN_STORE_KEY = "gw-admin-preview-data";

export type AdminOrderStatus = PreviewOrderStatus | "Pending";

export type AdminProduct = Omit<Product, "categoryId"> & {
  categoryId: string;
  isHidden: boolean;
  lowStockThreshold: number;
  costPrice?: number;
  discountType?: "percent" | "fixed";
  discountValue?: number;
  taxPercent?: number;
  isPreorder?: boolean;
  preorderNote?: string;
  colorStock?: Record<string, number>;
  materials?: string[];
  sizePrices?: Record<string, number>;
  sizeDiscounts?: Record<string, number>;
  colorImages?: Record<string, string[]>;
};

export type AdminCategory = {
  id: string;
  name: string;
  nameEn: string;
  parentId: string | null;
};

export type AdminColor = ProductColor;

export type AdminOrder = {
  id: string;
  placedAt: string;
  customer: string;
  phone: string;
  email: string;
  address: string;
  region: string;
  city: string;
  township: string;
  paymentMethod: string;
  notes: string;
  status: AdminOrderStatus;
  invoiceDataUrl?: string;
  invoiceName?: string;
  lines: Array<{
    productId: string;
    name: string;
    image: string;
    price: number;
    qty: number;
    size: string;
    color: string;
    material: string;
  }>;
  total: number;
};

export type AdminHeroSlide = {
  id: string;
  image: string;
  badge: string;
  title: string;
  subtitle: string;
  linkUrl: string;
  order: number;
};

export type AdminUser = {
  id: string;
  username: string;
  password: string;
  role: "admin" | "super_admin";
  createdAt: string;
};

export type AdminActivity = {
  id: string;
  actor: string;
  action: string;
  targetLabel: string;
  createdAt: string;
  meta?: Record<string, string>;
};

export type AdminRegion = { name: string; nameMy: string };
export type AdminCity = { name: string; nameMy: string; region: string };
export type AdminTownship = { name: string; nameMy: string; city: string };

export type AdminStoreData = {
  products: AdminProduct[];
  categories: AdminCategory[];
  colors: AdminColor[];
  sizes: string[];
  materials: string[];
  orders: AdminOrder[];
  regions: AdminRegion[];
  cities: AdminCity[];
  townships: AdminTownship[];
  slides: AdminHeroSlide[];
  admins: AdminUser[];
  activity: AdminActivity[];
};

const listeners = new Set<() => void>();
let memory: AdminStoreData | null = null;
const serverSeed = seedAdminStore();

function emit() {
  for (const listener of listeners) listener();
}

function uid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`;
}

function seedCategories(): AdminCategory[] {
  const rows: AdminCategory[] = [];
  for (const category of categories) {
    rows.push({
      id: category.id,
      name: category.name,
      nameEn: category.nameEn,
      parentId: null,
    });
    for (const sub of category.subcategories) {
      rows.push({
        id: `${category.id}-${sub.id}`,
        name: sub.name,
        nameEn: sub.name,
        parentId: category.id,
      });
    }
  }
  return rows;
}

function seedProducts(): AdminProduct[] {
  return products.map((product) => ({
    ...product,
    isHidden: false,
    lowStockThreshold: 8,
  }));
}

function seedOrders(): AdminOrder[] {
  const phones = ["09-2500-1001", "09-2500-1002", "09-2500-1003", "09-2500-1004"];
  const places = [
    { region: "Yangon Region", city: "Yangon", township: "Bahan", address: "12 Inya Road" },
    { region: "Yangon Region", city: "Yangon", township: "Kamayut", address: "45 Hledan Street" },
    { region: "Mandalay Region", city: "Mandalay", township: "Chanayethazan", address: "8 26th Street" },
    { region: "Yangon Region", city: "Yangon", township: "Sanchaung", address: "21 Bargayar Road" },
  ];
  return previewOrders.map((order, index) => {
    const place = places[index % places.length];
    return {
      id: order.id,
      placedAt: order.placedAt,
      customer: order.customer,
      phone: phones[index % phones.length],
      email: `${order.customer.toLowerCase().replace(/\s+/g, ".")}@example.preview`,
      address: place.address,
      region: place.region,
      city: place.city,
      township: place.township,
      paymentMethod: index % 2 === 0 ? "KBZPay" : "WavePay",
      notes: index === 0 ? "Please call before delivery." : "",
      status: index === 1 ? "Pending" : order.status,
      lines: order.lines.map((line) => ({
        productId: line.product.id,
        name: line.product.name,
        image: line.product.image,
        price: line.product.price,
        qty: line.qty,
        size: line.size,
        color: line.product.colors[0]?.name ?? "",
        material: line.product.material,
      })),
      total: order.total,
    };
  });
}

export function seedAdminStore(): AdminStoreData {
  const colorMap = new Map<string, AdminColor>();
  const sizeSet = new Set<string>();
  const materialSet = new Set<string>();
  for (const product of products) {
    for (const color of product.colors) colorMap.set(color.name, color);
    for (const size of product.sizes) sizeSet.add(size);
    materialSet.add(product.material);
  }

  return {
    products: seedProducts(),
    categories: seedCategories(),
    colors: [...colorMap.values()],
    sizes: [...sizeSet],
    materials: [...materialSet],
    orders: seedOrders(),
    regions: [
      { name: "Yangon Region", nameMy: "ရန်ကုန်တိုင်း" },
      { name: "Mandalay Region", nameMy: "မန္တလေးတိုင်း" },
    ],
    cities: [
      { name: "Yangon", nameMy: "ရန်ကုန်", region: "Yangon Region" },
      { name: "Mandalay", nameMy: "မန္တလေး", region: "Mandalay Region" },
    ],
    townships: [
      { name: "Bahan", nameMy: "ဗဟန်း", city: "Yangon" },
      { name: "Kamayut", nameMy: "ကမာရွတ်", city: "Yangon" },
      { name: "Sanchaung", nameMy: "စမ်းချောင်း", city: "Yangon" },
      { name: "Chanayethazan", nameMy: "ချမ်းအေးသာဇံ", city: "Mandalay" },
    ],
    slides: [],
    admins: [
      {
        id: "admin-owner",
        username: PREVIEW_ADMIN_USER,
        password: PREVIEW_ADMIN_PASSWORD,
        role: "super_admin",
        createdAt: "2026-12-01T09:00:00+06:30",
      },
    ],
    activity: [
      {
        id: "act-seed",
        actor: PREVIEW_ADMIN_USER,
        action: "login",
        targetLabel: "Admin console",
        createdAt: "2027-01-02T09:00:00+06:30",
      },
    ],
  };
}

function readStore(): AdminStoreData {
  if (memory) return memory;
  if (typeof window === "undefined") {
    return serverSeed;
  }
  try {
    const raw = window.localStorage.getItem(ADMIN_STORE_KEY);
    if (raw) {
      memory = JSON.parse(raw) as AdminStoreData;
      return memory;
    }
  } catch {
    // Fall through to seed data.
  }
  memory = seedAdminStore();
  window.localStorage.setItem(ADMIN_STORE_KEY, JSON.stringify(memory));
  return memory;
}

function writeStore(next: AdminStoreData) {
  memory = next;
  if (typeof window !== "undefined") {
    window.localStorage.setItem(ADMIN_STORE_KEY, JSON.stringify(next));
  }
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return readStore();
}

function getServerSnapshot() {
  return serverSeed;
}

function logActivity(data: AdminStoreData, action: string, targetLabel: string, meta?: Record<string, string>) {
  data.activity = [
    {
      id: uid("act"),
      actor: PREVIEW_ADMIN_USER,
      action,
      targetLabel,
      createdAt: new Date().toISOString(),
      meta,
    },
    ...data.activity,
  ].slice(0, 80);
}

export function findPreviewAdmin(username: string, password: string) {
  const store = typeof window === "undefined" ? seedAdminStore() : readStore();
  return store.admins.find(
    (admin) => admin.username === username.trim() && admin.password === password,
  );
}

type AdminStoreValue = AdminStoreData & {
  addProduct: (product: Omit<AdminProduct, "id">) => Promise<AdminProduct>;
  updateProduct: (id: string, patch: Partial<AdminProduct>) => Promise<void>;
  removeProduct: (id: string) => Promise<void>;
  addCategory: (nameEn: string, parentId?: string | null) => Promise<AdminCategory>;
  renameCategory: (id: string, nameEn: string) => Promise<void>;
  removeCategory: (id: string) => Promise<void>;
  addColor: (name: string, value: string) => void;
  removeColor: (name: string) => void;
  addSize: (name: string) => void;
  removeSize: (name: string) => void;
  addMaterial: (name: string) => void;
  removeMaterial: (name: string) => void;
  updateOrderStatus: (id: string, status: AdminOrderStatus) => void;
  attachOrderInvoice: (id: string, dataUrl: string, name: string) => void;
  addRegion: (name: string, nameMy: string) => void;
  removeRegion: (name: string) => void;
  addCity: (name: string, nameMy: string, region: string) => void;
  removeCity: (name: string) => void;
  addTownship: (name: string, nameMy: string, city: string) => void;
  removeTownship: (name: string) => void;
  addSlide: (slide: Omit<AdminHeroSlide, "id" | "order">) => Promise<void>;
  updateSlide: (id: string, patch: Partial<AdminHeroSlide>) => Promise<void>;
  removeSlide: (id: string) => Promise<void>;
  moveSlide: (id: string, direction: -1 | 1) => Promise<void>;
  addAdmin: (username: string, password: string, role: AdminUser["role"]) => string | null;
  removeAdmin: (id: string) => string | null;
  resetAdminPassword: (id: string, password: string) => void;
  changeOwnerPassword: (currentPassword: string, nextPassword: string) => string | null;
  recordLogin: () => void;
};

const AdminStoreContext = createContext<AdminStoreValue | null>(null);

export function AdminStoreProvider({ children }: { children: ReactNode }) {
  const data = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const mutate = useCallback((updater: (draft: AdminStoreData) => void) => {
    const next = structuredClone(readStore());
    updater(next);
    writeStore(next);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchAdminCatalog()
      .then((catalog) => {
        if (cancelled) return;
        mutate((draft) => {
          draft.products = catalog.products;
          draft.categories = catalog.categories;
          draft.slides = catalog.slides;
        });
      })
      .catch(() => {
        // Keep the local preview store if the database catalog cannot load.
      });
    return () => {
      cancelled = true;
    };
  }, [mutate]);

  const value = useMemo<AdminStoreValue>(() => {
    return {
      ...data,
      async addProduct(product) {
        const saved = await saveAdminProduct(product);
        mutate((draft) => {
          draft.products = saved.products;
          logActivity(draft, "product.create", saved.product.name);
        });
        return saved.product;
      },
      async updateProduct(id, patch) {
        const saved = await patchAdminProduct(id, patch);
        mutate((draft) => {
          draft.products = saved.products;
          logActivity(draft, "product.update", saved.product.name);
        });
      },
      async removeProduct(id) {
        const name = readStore().products.find((product) => product.id === id)?.name ?? id;
        const saved = await deleteAdminProduct(id);
        mutate((draft) => {
          draft.products = saved.products;
          logActivity(draft, "product.delete", name);
        });
      },
      async addCategory(nameEn, parentId = null) {
        if (parentId) {
          const response = await fetch("/api/admin/subcategories", {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-gw-admin-preview": "1" },
            body: JSON.stringify({ categoryId: parentId, name: nameEn }),
          });
          const body = (await response.json()) as { error?: string; categories?: Parameters<typeof categoriesFromTree>[0] };
          if (!response.ok) throw new Error(body.error ?? "Could not add that subcategory.");
          const created = {
            id: `${parentId}-${nameEn}`,
            name: nameEn,
            nameEn,
            parentId,
          };
          mutate((draft) => {
            if (body.categories) draft.categories = categoriesFromTree(body.categories);
            logActivity(draft, "category.create_sub", nameEn);
          });
          return created;
        }
        const saved = await createAdminCategory(nameEn);
        const categories = categoriesFromTree(saved.categories);
        const created = categories.find((category) => !category.parentId && category.nameEn === nameEn) ?? {
          id: nameEn,
          name: nameEn,
          nameEn,
          parentId: null,
        };
        mutate((draft) => {
          draft.categories = categories;
          logActivity(draft, "category.create_main", nameEn);
        });
        return created;
      },
      async renameCategory(id, nameEn) {
        const current = readStore().categories.find((category) => category.id === id);
        if (current?.parentId) {
          const subcategoryId = id.startsWith(`${current.parentId}-`) ? id.slice(current.parentId.length + 1) : id;
          const response = await fetch("/api/admin/subcategories", {
            method: "PATCH",
            headers: { "Content-Type": "application/json", "x-gw-admin-preview": "1" },
            body: JSON.stringify({ categoryId: current.parentId, id: subcategoryId, name: nameEn }),
          });
          const body = (await response.json()) as { error?: string; categories?: Parameters<typeof categoriesFromTree>[0] };
          if (!response.ok) throw new Error(body.error ?? "Could not rename that subcategory.");
          mutate((draft) => {
            if (body.categories) draft.categories = categoriesFromTree(body.categories);
          });
          return;
        }
        const saved = await renameAdminCategory(id, nameEn);
        mutate((draft) => {
          draft.categories = categoriesFromTree(saved.categories);
        });
      },
      async removeCategory(id) {
        const current = readStore().categories.find((category) => category.id === id);
        const name = current?.nameEn ?? id;
        if (current?.parentId) {
          const subcategoryId = id.startsWith(`${current.parentId}-`) ? id.slice(current.parentId.length + 1) : id;
          const response = await fetch("/api/admin/subcategories", {
            method: "DELETE",
            headers: { "Content-Type": "application/json", "x-gw-admin-preview": "1" },
            body: JSON.stringify({ categoryId: current.parentId, id: subcategoryId }),
          });
          const body = (await response.json()) as { error?: string; categories?: Parameters<typeof categoriesFromTree>[0] };
          if (!response.ok) throw new Error(body.error ?? "Could not delete that subcategory.");
          mutate((draft) => {
            if (body.categories) draft.categories = categoriesFromTree(body.categories);
            logActivity(draft, "category.delete", name);
          });
          return;
        }
        const saved = await deleteAdminCategory(id);
        mutate((draft) => {
          draft.categories = categoriesFromTree(saved.categories);
          logActivity(draft, "category.delete", name);
        });
      },
      addColor(name, value) {
        mutate((draft) => {
          if (!draft.colors.some((color) => color.name === name)) {
            draft.colors.push({ name, value });
          }
        });
      },
      removeColor(name) {
        mutate((draft) => {
          draft.colors = draft.colors.filter((color) => color.name !== name);
        });
      },
      addSize(name) {
        mutate((draft) => {
          if (!draft.sizes.includes(name)) draft.sizes.push(name);
        });
      },
      removeSize(name) {
        mutate((draft) => {
          draft.sizes = draft.sizes.filter((size) => size !== name);
        });
      },
      addMaterial(name) {
        mutate((draft) => {
          if (!draft.materials.includes(name)) draft.materials.push(name);
        });
      },
      removeMaterial(name) {
        mutate((draft) => {
          draft.materials = draft.materials.filter((material) => material !== name);
        });
      },
      updateOrderStatus(id, status) {
        mutate((draft) => {
          draft.orders = draft.orders.map((order) => (order.id === id ? { ...order, status } : order));
          logActivity(draft, "order.status_change", id, { status });
        });
      },
      attachOrderInvoice(id, dataUrl, name) {
        mutate((draft) => {
          draft.orders = draft.orders.map((order) =>
            order.id === id ? { ...order, invoiceDataUrl: dataUrl, invoiceName: name } : order,
          );
        });
      },
      addRegion(name, nameMy) {
        mutate((draft) => {
          if (!draft.regions.some((region) => region.name === name)) {
            draft.regions.push({ name, nameMy });
          }
        });
      },
      removeRegion(name) {
        mutate((draft) => {
          draft.regions = draft.regions.filter((region) => region.name !== name);
        });
      },
      addCity(name, nameMy, region) {
        mutate((draft) => {
          if (!draft.cities.some((city) => city.name === name)) {
            draft.cities.push({ name, nameMy, region });
          }
        });
      },
      removeCity(name) {
        mutate((draft) => {
          draft.cities = draft.cities.filter((city) => city.name !== name);
        });
      },
      addTownship(name, nameMy, city) {
        mutate((draft) => {
          if (!draft.townships.some((township) => township.name === name)) {
            draft.townships.push({ name, nameMy, city });
          }
        });
      },
      removeTownship(name) {
        mutate((draft) => {
          draft.townships = draft.townships.filter((township) => township.name !== name);
        });
      },
      async addSlide(slide) {
        const saved = await createAdminSlide(slide);
        mutate((draft) => {
          draft.slides = saved.slides;
        });
      },
      async updateSlide(id, patch) {
        const saved = await patchAdminSlide(id, patch);
        mutate((draft) => {
          draft.slides = saved.slides;
        });
      },
      async removeSlide(id) {
        const saved = await deleteAdminSlide(id);
        mutate((draft) => {
          draft.slides = saved.slides;
        });
      },
      async moveSlide(id, direction) {
        const saved = await patchAdminSlide(id, { direction });
        mutate((draft) => {
          draft.slides = saved.slides;
        });
      },
      addAdmin(username, password, role) {
        const trimmed = username.trim();
        if (!trimmed) return "Enter a username.";
        if (password.length < 8) return "Password must be at least 8 characters.";
        if (readStore().admins.some((admin) => admin.username === trimmed)) {
          return "That username already exists.";
        }
        mutate((draft) => {
          draft.admins.push({
            id: uid("admin"),
            username: trimmed,
            password,
            role,
            createdAt: new Date().toISOString(),
          });
          logActivity(draft, "admin.create", trimmed);
        });
        return null;
      },
      removeAdmin(id) {
        const current = readStore().admins.find((admin) => admin.id === id);
        if (!current) return "Admin not found.";
        if (current.role === "super_admin") return "The owner account stays in place.";
        mutate((draft) => {
          draft.admins = draft.admins.filter((admin) => admin.id !== id);
          logActivity(draft, "admin.delete", current.username);
        });
        return null;
      },
      resetAdminPassword(id, password) {
        mutate((draft) => {
          draft.admins = draft.admins.map((admin) => (admin.id === id ? { ...admin, password } : admin));
          const name = draft.admins.find((admin) => admin.id === id)?.username ?? id;
          logActivity(draft, "admin.reset_password", name);
        });
      },
      changeOwnerPassword(currentPassword, nextPassword) {
        const owner = readStore().admins.find((admin) => admin.role === "super_admin");
        if (!owner || owner.password !== currentPassword) return "Current password does not match.";
        if (nextPassword.length < 8) return "New password must be at least 8 characters.";
        mutate((draft) => {
          draft.admins = draft.admins.map((admin) =>
            admin.id === owner.id ? { ...admin, password: nextPassword } : admin,
          );
          logActivity(draft, "account.change_password", owner.username);
        });
        return null;
      },
      recordLogin() {
        mutate((draft) => {
          logActivity(draft, "login", "Admin console");
        });
      },
    };
  }, [data, mutate]);

  return <AdminStoreContext.Provider value={value}>{children}</AdminStoreContext.Provider>;
}

export function useAdminStore() {
  const value = useContext(AdminStoreContext);
  if (!value) {
    throw new Error("useAdminStore must be used within AdminStoreProvider");
  }
  return value;
}
