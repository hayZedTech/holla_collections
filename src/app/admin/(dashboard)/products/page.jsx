import React from "react";
import { getCategories, getProducts } from "@/lib/data";
import { ProductManager } from "@/components/admin/ProductManager";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const [products, categories] = await Promise.all([
    getProducts({ includeInactive: true }),
    getCategories(),
  ]);

  return <ProductManager initialProducts={products} categories={categories} />;
}
