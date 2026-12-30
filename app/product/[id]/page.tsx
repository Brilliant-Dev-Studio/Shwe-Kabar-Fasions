import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ProductDetail } from "@/components/product-detail";
import { getProduct, products } from "@/lib/catalog";

export function generateStaticParams() {
  return products.map((product) => ({ id: product.id }));
}

async function ProductLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = getProduct(id);
  if (!product) notFound();
  return <ProductDetail product={product} />;
}

export default function ProductPage({ params }: PageProps<"/product/[id]">) {
  return (
    <Suspense
      fallback={
        <main className="wrap py-14">
          <p>Loading product…</p>
        </main>
      }
    >
      <ProductLoader params={params} />
    </Suspense>
  );
}
