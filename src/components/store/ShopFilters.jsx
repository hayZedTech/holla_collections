"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";

export function ShopFilters({
  categories,
  activeCategory = "",
  activeSearch = "",
  activeSort = "newest",
  inStockOnly = false,
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchValue, setSearchValue] = useState(activeSearch);

  function updateParams(updates) {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (!value) {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });
    const qs = params.toString();
    router.push(qs ? `/shop?${qs}` : "/shop");
  }

  function handleSearch(e) {
    e.preventDefault();
    updateParams({ search: searchValue.trim() || null });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <form
          onSubmit={handleSearch}
          className="relative flex-1 max-w-md flex items-center gap-2"
        >
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 dark:text-slate-300 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Search products..."
              className="w-full pl-10 pr-9 py-2.5 rounded-full bg-white dark:bg-[#0F1C34] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D63DC]/35 focus:border-[#1D63DC]"
            />
            {searchValue && (
              <button
                type="button"
                onClick={() => {
                  setSearchValue("");
                  updateParams({ search: null });
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-300 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 rounded-full bg-[#0B3B8C] dark:bg-[#1D63DC] hover:bg-[#07265E] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-100 cursor-pointer select-none px-3.5 py-2 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1C34]">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) =>
                updateParams({ inStock: e.target.checked ? "true" : null })
              }
              className="rounded border-slate-300 text-[#0B3B8C] focus:ring-[#1D63DC]"
            />
            <span>In stock only</span>
          </label>

          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1C34] text-sm">
            <SlidersHorizontal className="h-4 w-4 text-slate-500 dark:text-slate-300" />
            <select
              value={activeSort}
              onChange={(e) =>
                updateParams({
                  sort: e.target.value === "newest" ? null : e.target.value,
                })
              }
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

      {categories.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => updateParams({ category: null })}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              !activeCategory
                ? "bg-[#0B3B8C] dark:bg-[#1D63DC] text-white shadow-xs"
                : "bg-slate-100 dark:bg-[#0F1C34] text-slate-700 dark:text-slate-100 border border-transparent dark:border-slate-800 hover:bg-[#EFF6FF] dark:hover:bg-slate-800 hover:text-[#0B3B8C] dark:hover:text-sky-300"
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => updateParams({ category: cat.slug })}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeCategory === cat.slug
                  ? "bg-[#0B3B8C] dark:bg-[#1D63DC] text-white shadow-xs"
                  : "bg-slate-100 dark:bg-[#0F1C34] text-slate-700 dark:text-slate-100 border border-transparent dark:border-slate-800 hover:bg-[#EFF6FF] dark:hover:bg-slate-800 hover:text-[#0B3B8C] dark:hover:text-sky-300"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
