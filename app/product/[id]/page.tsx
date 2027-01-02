import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ProductDetail } from "@/components/product-detail";
import { ProductDetailSkeleton } from "@/components/skeleton";
import { loadShopProduct, loadVisibleShopProducts } from "@/lib/storefront-load";
import { relatedCatalogProducts } from "@/lib/storefront-catalog";

async function ProductLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [product, catalog] = await Promise.all([loadShopProduct(id), loadVisibleShopProducts()]);
  if (!product) notFound();
  return <ProductDetail product={product} related={relatedCatalogProducts(catalog.products, product)} />;
}

export default function ProductPage({ params }: PageProps<"/product/[id]">) {
  return (
    <Suspense fallback={<ProductDetailSkeleton />}>
      <ProductLoader params={params} />
    </Suspense>
  );
}
