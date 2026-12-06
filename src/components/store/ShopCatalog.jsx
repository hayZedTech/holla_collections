"use client";

import React, { useMemo, useState } from "react";
import { Search, ShoppingBag, SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "@/components/store/ProductCard";

export function ShopCatalog({
  products = [],
  categories = [],
  initialCategory = "",
  initialSearch = "",
  initialSort = "newest",
  initialInStockOnly = false,
}) {
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [searchValue, setSearchValue] = useState(initialSearch);
  const [sort, setSort] = useState(initialSort);
  const [inStockOnly, setInStockOnly] = useState(initialInStockOnly);

  function syncUrl(nextCat, nextSearch, nextSort, nextInStock) {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams();
    if (nextCat) params.set("category", nextCat);
    if (nextSearch.trim()) params.set("search", nextSearch.trim());
    if (nextSort && nextSort !== "newest") params.set("sort", nextSort);
    if (nextInStock) params.set("inStock", "true");
    const qs = params.toString();
    const nextUrl = qs ? `/shop?${qs}` : "/shop";
    window.history.replaceState(null, "", nextUrl);
  }

  function handleCategoryChange(slug) {
    setActiveCategory(slug);
    syncUrl(slug, searchValue, sort, inStockOnly);
  }

  function handleSearchChange(val) {
    setSearchValue(val);
    syncUrl(activeCategory, val, sort, inStockOnly);
  }

  function handleSortChange(val) {
    setSort(val);
    syncUrl(activeCategory, searchValue, val, inStockOnly);
  }

  function handleInStockChange(checked) {
    setInStockOnly(checked);
    syncUrl(activeCategory, searchValue, sort, checked);
  }

  function handleReset() {
    setActiveCategory("");
    setSearchValue("");
    setSort("newest");
    setInStockOnly(false);
    syncUrl("", "", "newest", false);
  }

  const activeCategoryObj = useMemo(
    () => categories.find((c) => c.slug === activeCategory) || null,
    [categories, activeCategory]
  );

  const countBySlug = useMemo(() => {
    const map = new Map();
    for (const p of products) {
      const slug = p.category?.slug;
      if (slug) map.set(slug, (map.get(slug) || 0) + 1);
    }
    return map;
  }, [products]);

  const filteredProducts = useMemo(() => {
    let list = products;

    if (activeCategory) {
      list = list.filter((p) => p.category?.slug === activeCategory);
    }

    if (inStockOnly) {
      list = list.filter((p) => p.stock > 0);
    }

    const q = searchValue.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.description && p.description.toLowerCase().includes(q)) ||
          (p.category?.name && p.category.name.toLowerCase().includes(q))
      );
    }

    if (sort === "price_asc") {
      return [...list].sort((a, b) => Number(a.price) - Number(b.price));
    }
    if (sort === "price_desc") {
      return [...list].sort((a, b) => Number(b.price) - Number(a.price));
    }
    return list;
  }, [products, activeCategory, inStockOnly, searchValue, sort]);

  return (
    <div className="bg-slate-50/40 dark:bg-[#060D1B] min-h-[75vh]">
      {/* Dynamic Banner updates instantly when category changes */}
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

      {/* Filters & Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        <div className="space-y-5">
          {/* Top Search & Sort Row */}
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="h-4 w-4 text-slate-400 dark:text-slate-300 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchValue}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search products instantly..."
                className="w-full pl-10 pr-9 py-2.5 rounded-full bg-white dark:bg-[#0F1C34] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D63DC]/35 focus:border-[#1D63DC]"
              />
              {searchValue && (
                <button
                  type="button"
                  onClick={() => handleSearchChange("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-300 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-100 cursor-pointer select-none px-3.5 py-2 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1C34]">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => handleInStockChange(e.target.checked)}
                  className="rounded border-slate-300 text-[#0B3B8C] focus:ring-[#1D63DC]"
                />
                <span>In stock only</span>
              </label>

              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1C34] text-sm">
                <SlidersHorizontal className="h-4 w-4 text-slate-500 dark:text-slate-300" />
                <select
                  value={sort}
                  onChange={(e) => handleSortChange(e.target.value)}
                  className="bg-transparent font-medium text-slate-800 dark:text-white focus:outline-none cursor-pointer"
                >
                  <option value="newest" className="dark:bg-[#0F1C34]">
                    Newest Arrivals
                  </option>
                  <option value="price_asc" className="dark:bg-[#0F1C34]">
                    Price: Low to High
                  </option>
                  <option value="price_desc" className="dark:bg-[#0F1C34]">
                    Price: High to Low
                  </option>
                </select>
              </div>
            </div>
          </div>

          {/* Instant Category Pills */}
          {categories.length > 0 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => handleCategoryChange("")}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  !activeCategory
                    ? "bg-[#0B3B8C] dark:bg-[#1D63DC] text-white shadow-xs"
                    : "bg-slate-100 dark:bg-[#0F1C34] text-slate-700 dark:text-slate-100 border border-transparent dark:border-slate-800 hover:bg-[#EFF6FF] dark:hover:bg-slate-800 hover:text-[#0B3B8C] dark:hover:text-sky-300"
                }`}
              >
                All Categories ({products.length})
              </button>
              {categories.map((cat) => {
                const count = countBySlug.get(cat.slug) || 0;
                const active = activeCategory === cat.slug;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategoryChange(cat.slug)}
                    className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? "bg-[#0B3B8C] dark:bg-[#1D63DC] text-white shadow-xs"
                        : "bg-slate-100 dark:bg-[#0F1C34] text-slate-700 dark:text-slate-100 border border-transparent dark:border-slate-800 hover:bg-[#EFF6FF] dark:hover:bg-slate-800 hover:text-[#0B3B8C] dark:hover:text-sky-300"
                    }`}
                  >
                    {cat.name}
                    {count > 0 ? ` (${count})` : ""}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between text-xs sm:text-sm text-slate-600 dark:text-slate-200">
          <p>
            Showing{" "}
            <span className="font-bold text-slate-900 dark:text-white">
              {filteredProducts.length}
            </span>{" "}
            {filteredProducts.length === 1 ? "product" : "products"}
            {searchValue.trim() ? ` for "${searchValue.trim()}"` : ""}
          </p>
          {(activeCategory || searchValue.trim() || inStockOnly) && (
            <button
              type="button"
              onClick={handleReset}
              className="font-semibold text-[#0B3B8C] dark:text-sky-300 hover:underline cursor-pointer"
            >
              Reset all filters
            </button>
          )}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1C34] p-14 text-center">
            <ShoppingBag className="h-12 w-12 text-slate-400 dark:text-slate-500 mx-auto mb-3" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              No matching products found
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-200 mt-1 max-w-md mx-auto">
              {activeCategory || searchValue.trim() || inStockOnly
                ? "Try clearing your search or choosing a different category."
                : "Products added from the Admin Dashboard will show up here automatically."}
            </p>
            {(activeCategory || searchValue.trim() || inStockOnly) && (
              <button
                type="button"
                onClick={handleReset}
                className="mt-5 inline-flex items-center px-5 py-2.5 rounded-full bg-[#0B3B8C] dark:bg-[#1D63DC] hover:bg-[#07265E] text-white text-sm font-semibold cursor-pointer"
              >
                View All Products
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
