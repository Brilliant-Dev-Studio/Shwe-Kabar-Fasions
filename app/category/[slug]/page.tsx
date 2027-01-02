import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ListingPage } from "@/components/listing-page";
import { ListingSkeleton } from "@/components/skeleton";
import { loadCategory } from "@/lib/categories-db";
import { getCategory } from "@/lib/catalog";
import { publicDbError } from "@/lib/db";
import { categoryMetadata, pageMetadata } from "@/lib/seo";
import { productsInCategory } from "@/lib/storefront-catalog";
import { loadVisibleShopProducts } from "@/lib/storefront-load";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  try {
    const category = (await loadCategory(slug)) ?? getCategory(slug) ?? null;
    if (!category) {
      return pageMetadata({
        title: "Category not found",
        description: "That Golden World category is not available.",
        path: `/category/${slug}`,
        index: false,
      });
    }
    return categoryMetadata(category);
  } catch {
    return pageMetadata({
      title: "Category",
      description: "Shop Golden World categories.",
      path: `/category/${slug}`,
    });
  }
}

async function CategoryListing({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ sub?: string | string[] }>;
}) {
  const { slug } = await params;
  let category = null;
  try {
    category = await loadCategory(slug);
  } catch (error) {
    return (
      <main className="wrap py-14">
        <p>Could not load categories. {publicDbError(error)}</p>
      </main>
    );
  }
  if (!category) category = getCategory(slug) ?? null;
  if (!category) notFound();
  const sub = (await searchParams).sub;
  const subcategoryId = typeof sub === "string" ? sub : undefined;
  const catalog = await loadVisibleShopProducts();
  const shown = productsInCategory(catalog.products, category.id);

  return (
    <ListingPage
      title={`${category.name} · ${category.nameEn}`}
      products={shown}
      empty="No products in this line yet."
      categoryId={category.id}
      subcategoryId={subcategoryId}
      filters={
        category.subcategories.length
          ? [
              {
                href: `/category/${category.id}`,
                label: "All",
                active: !subcategoryId,
              },
              ...category.subcategories.map((item) => ({
                href: `/category/${category.id}?sub=${item.id}`,
                label: item.name,
                active: subcategoryId === item.id,
              })),
            ]
          : undefined
      }
    />
  );
}

export default function CategoryPage({
  params,
  searchParams,
}: PageProps<"/category/[slug]">) {
  return (
    <Suspense
      fallback={<ListingSkeleton titleWidth="w-64" />}
    >
      <CategoryListing params={params} searchParams={searchParams} />
    </Suspense>
  );
}
