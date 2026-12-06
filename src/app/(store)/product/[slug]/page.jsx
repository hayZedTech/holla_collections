import React from "react";
import { notFound } from "next/navigation";
import { getProductBySlug, getStoreSettings } from "@/lib/data";
import { ProductDetailClient } from "@/components/store/ProductDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    return { title: "Product Not Found" };
  }
  return {
    title: product.name,
    description:
      product.description ||
      `Shop ${product.name} at Holla Collections — Quality Products at Affordable Prices.`,
  };
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const [product, settings] = await Promise.all([
    getProductBySlug(slug),
    getStoreSettings(),
  ]);

  if (!product) {
    notFound();
  }

  return <ProductDetailClient product={product} settings={settings} />;
}
