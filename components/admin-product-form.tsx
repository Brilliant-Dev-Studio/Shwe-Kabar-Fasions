"use client";

import Image from "next/image";
import { useState } from "react";
import { ColorPicker } from "@/components/color-picker";
import { ImageDropzone } from "@/components/image-dropzone";
import { SearchableSelect } from "@/components/searchable-select";
import { useAdminStore, type AdminProduct } from "@/lib/admin-store";
import { formatPrice } from "@/lib/catalog";

const fieldClass =
  "w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink outline-none transition-colors focus:border-sky-deep";
const errorFieldClass = "border-brand-red focus:border-brand-red";
const labelClass = "mb-1.5 block text-xs font-semibold text-muted";
const cardClass = "rounded-md border border-line bg-white p-6";
const GENERAL_SUBCATEGORY = "__general__";

export type FormCategory = {
  id: string;
  name: string;
  subcategories: { id: string; name: string }[];
};

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-xs text-brand-red">{message}</p>;
}

function TagToggle({
  label,
  active,
  onClick,
  swatch,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  swatch?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm transition-colors ${
        active ? "border-2 border-ink font-semibold text-ink" : "border-line text-ink hover:border-ink"
      }`}
    >
      {swatch ? (
        <span className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/10" style={{ backgroundColor: swatch }} />
      ) : null}
      {label}
    </button>
  );
}

function SizePriceRow({
  label,
  value,
  basePrice,
  onChange,
}: {
  label: string;
  value: number | undefined;
  basePrice: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm text-ink">{label}</span>
      <div className="relative w-32">
        <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-muted">K</span>
        <input
          type="number"
          value={value ?? basePrice}
          onChange={(event) => onChange(Number(event.target.value) || 0)}
          placeholder={String(basePrice)}
          className={`${fieldClass} py-1.5 pl-6 text-xs`}
        />
      </div>
    </div>
  );
}

function ColorStockRow({
  label,
  value,
  baseStock,
  onChange,
}: {
  label: string;
  value: number | undefined;
  baseStock: number;
  onChange: (value: number | undefined) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm text-ink">{label}</span>
      <input
        type="number"
        min={0}
        value={value !== undefined ? String(value) : ""}
        onChange={(event) => {
          const raw = event.target.value;
          if (raw === "") {
            onChange(undefined);
            return;
          }
          const next = Number(raw);
          if (!Number.isNaN(next) && next >= 0) onChange(next);
        }}
        placeholder={String(baseStock)}
        className={`${fieldClass} w-24 py-1.5 text-xs`}
      />
    </div>
  );
}

function SizeDiscountRow({
  label,
  value,
  unit,
  overallValue,
  onChange,
  onClear,
}: {
  label: string;
  value: number | undefined;
  unit: string;
  overallValue: number;
  onChange: (value: number) => void;
  onClear: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm text-ink">{label}</span>
      <div className="flex items-center gap-1.5">
        <div className="relative w-32">
          <input
            type="number"
            value={value ?? ""}
            onChange={(event) => onChange(Number(event.target.value) || 0)}
            placeholder={overallValue ? `${overallValue}${unit}` : "Same as overall"}
            className={`${fieldClass} py-1.5 pr-7 text-xs`}
          />
          <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-muted">
            {unit}
          </span>
        </div>
        {value != null ? (
          <button
            type="button"
            onClick={onClear}
            aria-label={`Clear ${label} discount override`}
            className="text-xs text-muted hover:text-brand-red"
          >
            ✕
          </button>
        ) : null}
      </div>
    </div>
  );
}

function ImageManager({
  images,
  onImagesChange,
  colors,
  colorImages,
  onColorImagesChange,
}: {
  images: string[];
  onImagesChange: (urls: string[]) => void;
  colors: string[];
  colorImages: Record<string, string[]>;
  onColorImagesChange: (color: string, urls: string[]) => void;
}) {
  type Tab = "default" | "color";
  const [tab, setTab] = useState<Tab>("default");
  const tabs: { key: Tab; label: string; count?: number }[] = [
    { key: "default", label: "Default" },
    { key: "color", label: "By Color", count: colors.length },
  ];

  return (
    <div>
      <div className="mb-4 flex gap-1 rounded-md bg-zinc-100 p-1">
        {tabs.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`flex-1 rounded-md py-1.5 text-xs font-semibold transition-colors ${
              tab === item.key ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"
            }`}
          >
            {item.label}
            {item.count !== undefined && item.count > 0 ? ` (${item.count})` : ""}
          </button>
        ))}
      </div>

      {tab === "default" ? (
        <div>
          <p className="mb-3 text-xs text-muted">
            Main gallery — shown by default and whenever a color has no images of its own.
          </p>
          <ImageDropzone initialUrls={images} onChange={onImagesChange} />
        </div>
      ) : colors.length === 0 ? (
        <p className="text-sm text-muted">Select at least one color under Variants to add color-specific photos.</p>
      ) : (
        <div className="space-y-6">
          <p className="text-xs text-muted">
            Optional — a customer picking this color sees these photos instead of the default gallery.
          </p>
          {colors.map((color) => (
            <div key={color}>
              <span className={labelClass}>{color}</span>
              <ImageDropzone
                initialUrls={colorImages[color] ?? []}
                onChange={(urls) => onColorImagesChange(color, urls)}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function AddNew({
  placeholder,
  onAdd,
}: {
  placeholder: string;
  onAdd: (value: string) => void | Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");

  async function submit() {
    if (!value.trim()) return;
    await onAdd(value.trim());
    setValue("");
    setOpen(false);
  }

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="mt-2 text-xs font-medium text-sky-deep hover:underline">
        + Add new
      </button>
    );
  }

  return (
    <div className="mt-2 flex gap-2">
      <input
        autoFocus
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={placeholder}
        onKeyDown={(event) => {
          if (event.key !== "Enter") return;
          event.preventDefault();
          void submit();
        }}
        className={`${fieldClass} text-sm`}
      />
      <button type="button" onClick={() => void submit()} className="shrink-0 rounded-md bg-ink px-3 text-xs font-semibold text-white">
        Add
      </button>
      <button
        type="button"
        onClick={() => {
          setValue("");
          setOpen(false);
        }}
        aria-label="Cancel"
        className="shrink-0 rounded-md border border-line px-3 text-xs text-muted"
      >
        ✕
      </button>
    </div>
  );
}

function AddNewColor({ onAdd }: { onAdd: (name: string, hex: string) => void }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [hex, setHex] = useState("#000000");

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="mt-2 text-xs font-medium text-sky-deep hover:underline">
        + Add new
      </button>
    );
  }

  function submit() {
    if (!name.trim()) return;
    onAdd(name.trim(), hex);
    setName("");
    setHex("#000000");
    setOpen(false);
  }

  return (
    <div className="mt-2 flex gap-2">
      <ColorPicker value={hex} onChange={setHex} />
      <input
        autoFocus
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="New color name"
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            submit();
          }
        }}
        className={`${fieldClass} text-sm`}
      />
      <button type="button" onClick={submit} className="shrink-0 rounded-md bg-ink px-3 text-xs font-semibold text-white">
        Add
      </button>
      <button
        type="button"
        onClick={() => {
          setName("");
          setOpen(false);
        }}
        aria-label="Cancel"
        className="shrink-0 rounded-md border border-line px-3 text-xs text-muted"
      >
        ✕
      </button>
    </div>
  );
}

function PreviewImage({ src }: { src: string }) {
  if (src.startsWith("data:") || src.startsWith("blob:")) {
    // Local preview files stay in the browser as data URLs.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" className="h-full w-full object-cover" />;
  }
  return <Image src={src} alt="" fill sizes="280px" className="object-cover" />;
}

function initialSellingPrice(product?: AdminProduct) {
  if (!product) return "";
  if (product.compareAt && product.compareAt > 0) return String(product.compareAt);
  return String(product.price);
}

function initialDiscount(product?: AdminProduct) {
  if (!product) return { type: "percent" as const, value: "" };
  if (product.discountType && product.discountValue) {
    return { type: product.discountType, value: String(product.discountValue) };
  }
  if (product.compareAt && product.compareAt > product.price) {
    return { type: "fixed" as const, value: String(product.compareAt - product.price) };
  }
  return { type: "percent" as const, value: "" };
}

export function ProductForm({
  initialProduct,
  categories,
  submitLabel,
  onAddMainCategory,
  onAddSubcategory,
  onSubmit,
}: {
  initialProduct?: AdminProduct;
  categories: FormCategory[];
  submitLabel: string;
  onAddMainCategory: (name: string) => FormCategory | Promise<FormCategory>;
  onAddSubcategory: (categoryId: string, name: string) => Promise<{ id: string; name: string }>;
  onSubmit: (product: Omit<AdminProduct, "id">) => Promise<void>;
}) {
  const { colors, sizes, materials, addColor, addSize, addMaterial } = useAdminStore();
  const [submitting, setSubmitting] = useState(false);
  const discount = initialDiscount(initialProduct);

  const [title, setTitle] = useState(initialProduct?.name ?? "");
  const [nameMy, setNameMy] = useState(initialProduct?.nameMy ?? "");
  const [sku, setSku] = useState(initialProduct?.sku ?? "");
  const [mainCategoryId, setMainCategoryId] = useState(initialProduct?.categoryId ?? categories[0]?.id ?? "");
  const [subcategoryId, setSubcategoryId] = useState(
    initialProduct
      ? initialProduct.subcategoryId || GENERAL_SUBCATEGORY
      : (categories[0]?.subcategories[0]?.id ?? GENERAL_SUBCATEGORY),
  );
  const [price, setPrice] = useState(initialSellingPrice(initialProduct));
  const [costPrice, setCostPrice] = useState(initialProduct?.costPrice ? String(initialProduct.costPrice) : "");
  const [discountType, setDiscountType] = useState<"percent" | "fixed">(discount.type);
  const [discountValue, setDiscountValue] = useState(discount.value);
  const [taxPercent, setTaxPercent] = useState(initialProduct?.taxPercent ? String(initialProduct.taxPercent) : "");
  const [isPreorder, setIsPreorder] = useState(initialProduct?.isPreorder ?? false);
  const [preorderNote, setPreorderNote] = useState(initialProduct?.preorderNote ?? "");
  const [isHidden, setIsHidden] = useState(initialProduct?.isHidden ?? false);
  const [stock, setStock] = useState(initialProduct ? String(initialProduct.stock) : "0");
  const [colorStock, setColorStock] = useState<Record<string, number>>(initialProduct?.colorStock ?? {});
  const [lowStockThreshold, setLowStockThreshold] = useState(
    initialProduct ? String(initialProduct.lowStockThreshold) : "8",
  );
  const [description, setDescription] = useState(initialProduct?.description ?? "");
  const [selectedColors, setSelectedColors] = useState<string[]>(initialProduct?.colors.map((color) => color.name) ?? []);
  const [selectedSizes, setSelectedSizes] = useState<string[]>(initialProduct?.sizes ?? []);
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>(
    initialProduct?.materials ?? (initialProduct?.material ? [initialProduct.material] : []),
  );
  const [images, setImages] = useState<string[]>(
    initialProduct?.images?.length ? [...initialProduct.images] : initialProduct?.image ? [initialProduct.image] : [],
  );
  const [sizePrices, setSizePrices] = useState<Record<string, number>>(initialProduct?.sizePrices ?? {});
  const [sizeDiscounts, setSizeDiscounts] = useState<Record<string, number>>(initialProduct?.sizeDiscounts ?? {});
  const [colorImages, setColorImages] = useState<Record<string, string[]>>(initialProduct?.colorImages ?? {});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const selectedMain = categories.find((category) => category.id === mainCategoryId);
  const subOptions = selectedMain
    ? [
        { value: GENERAL_SUBCATEGORY, label: `${selectedMain.name} (General)` },
        ...selectedMain.subcategories.map((subcategory) => ({ value: subcategory.id, label: subcategory.name })),
      ]
    : [];
  const selectedSubLabel =
    subcategoryId === GENERAL_SUBCATEGORY
      ? selectedMain?.name ?? ""
      : selectedMain?.subcategories.find((subcategory) => subcategory.id === subcategoryId)?.name ?? selectedMain?.name ?? "";

  function toggleColor(name: string) {
    setSelectedColors((prev) => (prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]));
  }
  function toggleSize(size: string) {
    setSelectedSizes((prev) => (prev.includes(size) ? prev.filter((item) => item !== size) : [...prev, size]));
  }
  function toggleMaterial(material: string) {
    setSelectedMaterials((prev) => (prev.includes(material) ? prev.filter((item) => item !== material) : [...prev, material]));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const errors: Record<string, string> = {};
    if (!title.trim()) errors.title = "Title is required.";
    if (!mainCategoryId) errors.category = "Pick a category.";
    if (!price || Number(price) <= 0) errors.price = "Enter a valid price.";
    if (costPrice && Number(costPrice) < 0) errors.costPrice = "Enter a valid cost.";
    if (discountValue && discountType === "percent" && (Number(discountValue) < 0 || Number(discountValue) > 100)) {
      errors.discountValue = "Enter 0-100.";
    }
    if (discountValue && discountType === "fixed" && Number(discountValue) < 0) {
      errors.discountValue = "Enter a valid amount.";
    }
    if (taxPercent && (Number(taxPercent) < 0 || Number(taxPercent) > 100)) errors.taxPercent = "Enter 0-100.";
    if (stock && Number(stock) < 0) errors.stock = "Enter a valid stock count.";
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const sellingPrice = Number(price) || 0;
    const discountAmount = Number(discountValue) || 0;
    const tax = Number(taxPercent) || 0;
    const discounted =
      discountType === "fixed" ? sellingPrice - discountAmount : sellingPrice * (1 - discountAmount / 100);
    const finalPrice = Math.max(0, Math.round(discounted * (1 + tax / 100)));
    const gallery = images.length > 0 ? images : ["/logo-mark.png"];
    const selectedColorRows = selectedColors.map((name) => {
      const match = colors.find((color) => color.name === name);
      return { name, value: match?.value ?? "#000000" };
    });

    const product: Omit<AdminProduct, "id"> = {
      name: title.trim(),
      nameMy: nameMy.trim() || title.trim(),
      categoryId: mainCategoryId,
      subcategoryId: subcategoryId === GENERAL_SUBCATEGORY ? "" : subcategoryId,
      price: finalPrice,
      compareAt: finalPrice < sellingPrice ? sellingPrice : undefined,
      sizes: selectedSizes,
      image: gallery[0],
      images: gallery,
      sizeImages: Object.fromEntries(selectedSizes.map((size) => [size, gallery])),
      description: description.trim(),
      material: selectedMaterials[0] ?? initialProduct?.material ?? "Cotton",
      care: initialProduct?.care ?? "Machine wash cold. Line dry in shade.",
      sku: sku.trim() || `GW-${Date.now().toString().slice(-6)}`,
      stock: Number(stock) || 0,
      colors: selectedColorRows,
      isHidden,
      lowStockThreshold: Number(lowStockThreshold) || 8,
      costPrice: Number(costPrice) || 0,
      discountType,
      discountValue: discountAmount,
      taxPercent: tax,
      isPreorder,
      preorderNote: preorderNote.trim(),
      colorStock: Object.fromEntries(
        selectedColors.filter((name) => colorStock[name] != null).map((name) => [name, colorStock[name]]),
      ),
      materials: selectedMaterials,
      sizePrices: Object.fromEntries(selectedSizes.map((size) => [size, sizePrices[size] ?? sellingPrice])),
      sizeDiscounts: Object.fromEntries(
        selectedSizes.filter((size) => sizeDiscounts[size] != null).map((size) => [size, sizeDiscounts[size]]),
      ),
      colorImages: Object.fromEntries(
        selectedColors.map((name) => [name, colorImages[name] ?? []]).filter(([, urls]) => (urls as string[]).length > 0),
      ),
      bestSeller: initialProduct?.bestSeller,
      sold: initialProduct?.sold,
    };

    setSubmitting(true);
    try {
      await onSubmit(product);
    } finally {
      setSubmitting(false);
    }
  }

  const previewImage = images[0] || "/logo-mark.png";
  const previewBasePrice = Number(price || 0);
  const previewDiscounted =
    discountType === "fixed"
      ? previewBasePrice - Number(discountValue || 0)
      : previewBasePrice * (1 - Number(discountValue || 0) / 100);
  const previewFinalPrice = Math.max(0, Math.round(previewDiscounted * (1 + Number(taxPercent || 0) / 100)));

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <div className={cardClass}>
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wide">Details</h2>
          <div className="space-y-4">
            <div>
              <label className={labelClass} htmlFor="title">
                Title *
              </label>
              <input
                id="title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Adult Oxford Shirt"
                className={`${fieldClass} ${fieldErrors.title ? errorFieldClass : ""}`}
              />
              <FieldError message={fieldErrors.title} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="nameMy">
                  Myanmar name
                </label>
                <input
                  id="nameMy"
                  value={nameMy}
                  onChange={(event) => setNameMy(event.target.value)}
                  placeholder="မြန်မာအမည်"
                  className={fieldClass}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="sku">
                  SKU
                </label>
                <input
                  id="sku"
                  value={sku}
                  onChange={(event) => setSku(event.target.value)}
                  placeholder="GW-1001"
                  className={fieldClass}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="mainCategory">
                  Main Category *
                </label>
                <SearchableSelect
                  id="mainCategory"
                  value={mainCategoryId}
                  options={categories.map((category) => ({ value: category.id, label: category.name }))}
                  onChange={(id) => {
                    setMainCategoryId(id);
                    const main = categories.find((category) => category.id === id);
                    setSubcategoryId(main?.subcategories[0]?.id ?? GENERAL_SUBCATEGORY);
                  }}
                  placeholder="Select main category"
                  error={!!fieldErrors.category}
                />
                <FieldError message={fieldErrors.category} />
                <AddNew
                  placeholder="New main category name"
                  onAdd={async (name) => {
                    const created = await onAddMainCategory(name);
                    setMainCategoryId(created.id);
                    setSubcategoryId(GENERAL_SUBCATEGORY);
                  }}
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="subCategory">
                  Sub-Category *
                </label>
                <SearchableSelect
                  id="subCategory"
                  value={subcategoryId}
                  options={subOptions}
                  onChange={setSubcategoryId}
                  placeholder="Select sub-category"
                />
                <AddNew
                  placeholder="New sub-category name"
                  onAdd={async (name) => {
                    try {
                      const created = await onAddSubcategory(mainCategoryId, name);
                      setSubcategoryId(created.id);
                    } catch (error) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        category: error instanceof Error ? error.message : "Could not add that subcategory.",
                      }));
                    }
                  }}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="price">
                  Selling Price *
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted">K</span>
                  <input
                    id="price"
                    type="number"
                    min={0}
                    value={price}
                    onChange={(event) => setPrice(event.target.value)}
                    placeholder="150000"
                    className={`${fieldClass} pl-6 ${fieldErrors.price ? errorFieldClass : ""}`}
                  />
                </div>
                <FieldError message={fieldErrors.price} />
              </div>

              <div>
                <label className={labelClass} htmlFor="costPrice">
                  Cost Price
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted">K</span>
                  <input
                    id="costPrice"
                    type="number"
                    min={0}
                    value={costPrice}
                    onChange={(event) => setCostPrice(event.target.value)}
                    placeholder="80000"
                    className={`${fieldClass} pl-6 ${fieldErrors.costPrice ? errorFieldClass : ""}`}
                  />
                </div>
                <FieldError message={fieldErrors.costPrice} />
                <p className="mt-1 text-[11px] text-muted">What it costs you — used to compute profit. Not shown to customers.</p>
              </div>
            </div>

            <div>
              <span className={labelClass}>Discount</span>
              <div className="flex gap-2">
                <div className="flex rounded-md border border-line p-0.5">
                  {(["percent", "fixed"] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setDiscountType(type)}
                      className={`rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
                        discountType === type ? "bg-sky-deep text-white" : "text-muted hover:text-ink"
                      }`}
                    >
                      {type === "percent" ? "%" : "K"}
                    </button>
                  ))}
                </div>
                <div className="relative flex-1">
                  <input
                    id="discountValue"
                    type="number"
                    min={0}
                    max={discountType === "percent" ? 100 : undefined}
                    value={discountValue}
                    onChange={(event) => setDiscountValue(event.target.value)}
                    placeholder="0"
                    className={`${fieldClass} pr-8 ${fieldErrors.discountValue ? errorFieldClass : ""}`}
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted">
                    {discountType === "percent" ? "%" : "K"}
                  </span>
                </div>
              </div>
              <FieldError message={fieldErrors.discountValue} />
            </div>

            <div>
              <label className={labelClass} htmlFor="taxPercent">
                Tax
              </label>
              <div className="relative">
                <input
                  id="taxPercent"
                  type="number"
                  min={0}
                  max={100}
                  value={taxPercent}
                  onChange={(event) => setTaxPercent(event.target.value)}
                  placeholder="0"
                  className={`${fieldClass} pr-8 ${fieldErrors.taxPercent ? errorFieldClass : ""}`}
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted">%</span>
              </div>
              <FieldError message={fieldErrors.taxPercent} />
              <p className="mt-1 text-[11px] text-muted">Applied on top of the discounted price, shown to customers.</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="stock">
                  Stock
                </label>
                <input
                  id="stock"
                  type="number"
                  min={0}
                  value={stock}
                  onChange={(event) => setStock(event.target.value)}
                  placeholder="20"
                  className={`${fieldClass} ${fieldErrors.stock ? errorFieldClass : ""}`}
                />
                <FieldError message={fieldErrors.stock} />
              </div>

              <div>
                <label className={labelClass} htmlFor="lowStockThreshold">
                  Low Stock Alert At
                </label>
                <input
                  id="lowStockThreshold"
                  type="number"
                  min={0}
                  value={lowStockThreshold}
                  onChange={(event) => setLowStockThreshold(event.target.value)}
                  placeholder="5"
                  className={fieldClass}
                />
                <p className="mt-1 text-[11px] text-muted">Flagged on the dashboard when stock drops to this or below.</p>
              </div>
            </div>

            {selectedColors.length > 0 ? (
              <div>
                <span className={labelClass}>Stock by Color</span>
                <p className="mb-2 text-[11px] text-muted">
                  Overrides the overall stock above for that color. Leave a color blank to keep using it.
                </p>
                <div className="space-y-2 rounded-md border border-line p-3">
                  {selectedColors.map((color) => (
                    <ColorStockRow
                      key={color}
                      label={color}
                      value={colorStock[color]}
                      baseStock={Number(stock) || 0}
                      onChange={(value) =>
                        setColorStock((prev) => {
                          if (value === undefined) {
                            const next = { ...prev };
                            delete next[color];
                            return next;
                          }
                          return { ...prev, [color]: value };
                        })
                      }
                    />
                  ))}
                </div>
              </div>
            ) : null}

            <div>
              <label className="flex items-center justify-between gap-3">
                <span className={labelClass}>Hide from storefront</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isHidden}
                  onClick={() => setIsHidden((value) => !value)}
                  className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${isHidden ? "bg-sky-deep" : "bg-zinc-300"}`}
                >
                  <span
                    className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                      isHidden ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </label>
              <p className="mt-1 text-[11px] text-muted">
                Hidden products stay in admin but disappear from the storefront, search, and sitemap.
              </p>
            </div>

            <div>
              <label className="flex items-center justify-between gap-3">
                <span className={labelClass}>Preorder</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isPreorder}
                  onClick={() => setIsPreorder((value) => !value)}
                  className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                    isPreorder ? "bg-sky-deep" : "bg-zinc-300"
                  }`}
                >
                  <span
                    className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                      isPreorder ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </label>
              <p className="mt-1 text-[11px] text-muted">
                Storefront shows &quot;Preorder&quot; instead of &quot;Buy Now&quot; — customers can order before stock arrives.
              </p>

              {isPreorder ? (
                <input
                  type="text"
                  value={preorderNote}
                  onChange={(event) => setPreorderNote(event.target.value)}
                  placeholder="e.g. Ships in 2-3 weeks"
                  className={`${fieldClass} mt-2`}
                />
              ) : null}
            </div>

            <div>
              <label className={labelClass} htmlFor="description">
                Description
              </label>
              <textarea
                id="description"
                rows={4}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="What makes this product worth buying?"
                className={fieldClass}
              />
            </div>
          </div>
        </div>

        <div className={cardClass}>
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wide">Variants</h2>
          <div className="space-y-6">
            <div>
              <span className={labelClass}>Colors *</span>
              <div className="flex flex-wrap gap-2">
                {colors.map((color) => (
                  <TagToggle
                    key={color.name}
                    label={color.name}
                    swatch={color.value}
                    active={selectedColors.includes(color.name)}
                    onClick={() => toggleColor(color.name)}
                  />
                ))}
              </div>
              <AddNewColor
                onAdd={(name, hex) => {
                  addColor(name, hex);
                  setSelectedColors((prev) => [...prev, name]);
                }}
              />
            </div>

            <div>
              <span className={labelClass}>Sizes *</span>
              <div className="flex flex-wrap gap-2">
                {sizes.map((size) => (
                  <TagToggle key={size} label={size} active={selectedSizes.includes(size)} onClick={() => toggleSize(size)} />
                ))}
              </div>
              <AddNew
                placeholder="New size name"
                onAdd={(value) => {
                  addSize(value);
                  setSelectedSizes((prev) => [...prev, value]);
                }}
              />
            </div>

            <div>
              <span className={labelClass}>Materials</span>
              <div className="flex flex-wrap gap-2">
                {materials.map((material) => (
                  <TagToggle
                    key={material}
                    label={material}
                    active={selectedMaterials.includes(material)}
                    onClick={() => toggleMaterial(material)}
                  />
                ))}
              </div>
              <AddNew
                placeholder="New material name"
                onAdd={(value) => {
                  addMaterial(value);
                  setSelectedMaterials((prev) => [...prev, value]);
                }}
              />
            </div>
          </div>
        </div>

        {selectedSizes.length > 0 ? (
          <div className={cardClass}>
            <h2 className="mb-1 text-sm font-bold uppercase tracking-wide">Size Pricing</h2>
            <p className="mb-4 text-xs text-muted">
              Exact price for each size — replaces the base price entirely (not added on top).
            </p>
            <div className="space-y-2">
              {selectedSizes.map((size) => (
                <SizePriceRow
                  key={size}
                  label={size}
                  value={sizePrices[size]}
                  basePrice={Number(price) || 0}
                  onChange={(value) => setSizePrices((prev) => ({ ...prev, [size]: value }))}
                />
              ))}
            </div>
          </div>
        ) : null}

        {selectedSizes.length > 0 ? (
          <div className={cardClass}>
            <h2 className="mb-1 text-sm font-bold uppercase tracking-wide">Size Discounts</h2>
            <p className="mb-4 text-xs text-muted">
              Override the overall discount for a specific size. Leave blank to use the overall discount below.
            </p>
            <div className="space-y-2">
              {selectedSizes.map((size) => (
                <SizeDiscountRow
                  key={size}
                  label={size}
                  value={sizeDiscounts[size]}
                  unit={discountType === "percent" ? "%" : "K"}
                  overallValue={Number(discountValue) || 0}
                  onChange={(value) => setSizeDiscounts((prev) => ({ ...prev, [size]: value }))}
                  onClear={() =>
                    setSizeDiscounts((prev) => {
                      const next = { ...prev };
                      delete next[size];
                      return next;
                    })
                  }
                />
              ))}
            </div>
          </div>
        ) : null}
      </div>

      <div className="space-y-6 lg:sticky lg:top-24 lg:self-start">
        <div className={cardClass}>
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wide">Preview</h2>
          <div className="relative aspect-square overflow-hidden rounded-md bg-zinc-100">
            <PreviewImage src={previewImage} />
          </div>
          <p className="mt-3 text-[11px] font-medium uppercase tracking-[0.12em] text-muted">
            {selectedSubLabel || "Category"}
          </p>
          <p className="mt-1 text-sm text-ink">{title || "Product title"}</p>
          {Number(discountValue) > 0 ? (
            <div className="mt-1 flex items-center gap-2">
              <span className="text-base font-semibold text-brand-red">{formatPrice(previewFinalPrice)}</span>
              <span className="text-xs text-muted line-through">{formatPrice(Number(price || 0))}</span>
              <span className="rounded bg-brand-red px-1.5 py-0.5 text-[10px] font-bold text-white">
                {discountType === "percent" ? `-${discountValue}%` : `-${formatPrice(Number(discountValue))}`}
              </span>
            </div>
          ) : (
            <p className="mt-1 text-base font-semibold text-ink">{price ? formatPrice(Number(price)) : "0 MMK"}</p>
          )}
          {Number(stock) <= 0 ? (
            <p className="mt-2 text-xs font-semibold text-brand-red">Out of stock</p>
          ) : Number(stock) <= Number(lowStockThreshold || 0) ? (
            <p className="mt-2 text-xs font-semibold text-amber-600">Low stock — {stock} left</p>
          ) : (
            <p className="mt-2 text-xs text-muted">{stock} in stock</p>
          )}
        </div>

        <div className={cardClass}>
          <h2 className="mb-1 text-sm font-bold uppercase tracking-wide">Images</h2>
          <p className="mb-4 text-xs text-muted">Up to 4 photos per section. Files stay in this browser preview.</p>
          <ImageManager
            images={images}
            onImagesChange={setImages}
            colors={selectedColors}
            colorImages={colorImages}
            onColorImagesChange={(color, urls) => setColorImages((prev) => ({ ...prev, [color]: urls }))}
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-md bg-sky-deep py-3 text-xs font-semibold uppercase tracking-widest text-white hover:bg-sky-dark disabled:opacity-60"
        >
          {submitting ? "Saving…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
