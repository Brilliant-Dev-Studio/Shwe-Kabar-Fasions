import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ListingPage } from "@/components/listing-page";
import {
  categories,
  getCategory,
  productsInCategory,
} from "@/lib/catalog";

export function generateStaticParams() {
  return categories.map((category) => ({ slug: category.id }));
}

async function CategoryListing({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ sub?: string | string[] }>;
}) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();
  const sub = (await searchParams).sub;
  const subcategoryId = typeof sub === "string" ? sub : undefined;
  const shown = productsInCategory(category.id, subcategoryId);

  return (
    <ListingPage
      title={`${category.name} · ${category.nameEn}`}
      products={shown}
      empty="No products in this line yet."
      categoryId={category.id}
      filters={[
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
      ]}
    />
  );
}

export default function CategoryPage({
  params,
  searchParams,
}: PageProps<"/category/[slug]">) {
  return (
    <Suspense
      fallback={
        <main className="wrap py-14">
          <p>Loading category…</p>
        </main>
      }
    >
      <CategoryListing params={params} searchParams={searchParams} />
    </Suspense>
  );
}
