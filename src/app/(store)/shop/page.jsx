import React, { Suspense } from "react";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { getCategories, getProducts } from "@/lib/data";
import { ProductCard } from "@/components/store/ProductCard";
import { ShopFilters } from "@/components/store/ShopFilters";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Shop All Products",
};

export default async function ShopPage({ searchParams }) {
  const params = await searchParams;
  const categorySlug = params.category || undefined;
  const search = params.search || undefined;
  const sort =
    params.sort === "price_asc" || params.sort === "price_desc"
      ? params.sort
      : "newest";
  const inStockOnly = params.inStock === "true";

  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts({
      categorySlug,
      search,
      sort,
      inStockOnly,
    }),
  ]);

  const activeCategoryObj = categories.find((c) => c.slug === categorySlug);

  return (
    <div className="bg-slate-50/40 dark:bg-[#060D1B] min-h-[75vh]">
      <div className="bg-gradient-to-r from-[#061E4A] via-[#0B3B8C] to-[#1D63DC] dark:from-[#040D21] dark:via-[#09245B] dark:to-[#1346A8] text-white py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-widest text-sky-200 mb-1.5">
            Holla Collections Catalog
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-white">
            {activeCategoryObj ? activeCategoryObj.name : "Shop All Products"}
          </h1>
          <p className="text-sm sm:text-base text-white/95 mt-2 max-w-2xl">
            {activeCategoryObj?.description ||
              "Explore quality everyday essentials sourced directly from China at affordable prices."}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        <Suspense fallback={null}>
          <ShopFilters
            categories={categories}
            activeCategory={categorySlug}
            activeSearch={search}
            activeSort={sort}
            inStockOnly={inStockOnly}
          />
        </Suspense>

        <div className="flex items-center justify-between text-xs sm:text-sm text-slate-600 dark:text-slate-200">
          <p>
            Showing{" "}
            <span className="font-bold text-slate-900 dark:text-white">
              {products.length}
            </span>{" "}
            {products.length === 1 ? "product" : "products"}
            {search ? ` for "${search}"` : ""}
          </p>
          {(categorySlug || search || inStockOnly) && (
            <Link
              href="/shop"
              className="font-semibold text-[#0B3B8C] dark:text-sky-300 hover:underline"
            >
              Reset all filters
            </Link>
          )}
        </div>

        {products.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1C34] p-14 text-center">
            <ShoppingBag className="h-12 w-12 text-slate-400 dark:text-slate-500 mx-auto mb-3" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              No matching products found
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-200 mt-1 max-w-md mx-auto">
              {categorySlug || search || inStockOnly
                ? "Try clearing your search or choosing a different category."
                : "Products added from the Admin Dashboard will show up here automatically."}
            </p>
            {(categorySlug || search || inStockOnly) && (
              <Link
                href="/shop"
                className="mt-5 inline-flex items-center px-5 py-2.5 rounded-full bg-[#0B3B8C] dark:bg-[#1D63DC] hover:bg-[#07265E] text-white text-sm font-semibold"
              >
                View All Products
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
