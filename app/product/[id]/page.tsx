import { Suspense } from "react";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { ProductDetail } from "@/components/product-detail";
import { ProductDetailSkeleton } from "@/components/skeleton";
import { loadShopProduct, loadVisibleShopProducts } from "@/lib/storefront-load";
import { relatedCatalogProducts } from "@/lib/storefront-catalog";
import { breadcrumbJsonLd, pageMetadata, productImage, productJsonLd } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await loadShopProduct(id);
  if (!product) {
    return pageMetadata({
      title: "Product not found",
      description: "That Golden World product is not available.",
      path: `/product/${id}`,
      index: false,
    });
  }
  return pageMetadata({
    title: product.name,
    description: product.description || `${product.name} ${product.nameMy} at Golden World.`,
    path: `/product/${product.id}`,
    image: productImage(product),
  });
}

async function ProductLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [product, catalog] = await Promise.all([loadShopProduct(id), loadVisibleShopProducts()]);
  if (!product) notFound();
  return (
    <>
      <JsonLd data={productJsonLd(product)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Shop", path: "/shop" },
          { name: product.name, path: `/product/${product.id}` },
        ])}
      />
      <ProductDetail product={product} related={relatedCatalogProducts(catalog.products, product)} />
    </>
  );
}

export default function ProductPage({ params }: PageProps<"/product/[id]">) {
  return (
    <Suspense fallback={<ProductDetailSkeleton />}>
      <ProductLoader params={params} />
    </Suspense>
  );
}
