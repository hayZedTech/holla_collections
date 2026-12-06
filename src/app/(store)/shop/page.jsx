import React from "react";
import { getCategories, getProducts } from "@/lib/data";
import { ShopCatalog } from "@/components/store/ShopCatalog";

export const revalidate = 60;

export const metadata = {
  title: "Shop All Products",
};

export default async function ShopPage({ searchParams }) {
  const params = await searchParams;
  const initialCategory = params.category || "";
  const initialSearch = params.search || "";
  const initialSort =
    params.sort === "price_asc" || params.sort === "price_desc"
      ? params.sort
      : "newest";
  const initialInStockOnly = params.inStock === "true";

  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts(),
  ]);

  return (
    <ShopCatalog
      categories={categories}
      products={products}
      initialCategory={initialCategory}
      initialSearch={initialSearch}
      initialSort={initialSort}
      initialInStockOnly={initialInStockOnly}
    />
  );
}
