import React from "react";
import Link from "next/link";
import { ArrowRight, FolderKanban } from "lucide-react";
import { getCategories, getProducts } from "@/lib/data";
import { CategoryIcon } from "@/components/CategoryIcon";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Categories",
  description:
    "Browse all shopping departments at Holla Collections — Women's Fashion, Men's Fashion, Shoes, Bags, Jewellery, Beauty, Home Appliances, Gadgets & more.",
};

export default async function CategoriesPage() {
  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts(),
  ]);

  const countByCategoryId = new Map();
  for (const product of products) {
    if (product.category_id) {
      countByCategoryId.set(
        product.category_id,
        (countByCategoryId.get(product.category_id) || 0) + 1
      );
    }
  }

  return (
    <div className="bg-slate-50/50 dark:bg-[#060D1B] min-h-[75vh]">
      <div className="bg-gradient-to-r from-[#061E4A] via-[#0B3B8C] to-[#1D63DC] dark:from-[#040D21] dark:via-[#09245B] dark:to-[#1346A8] text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-widest text-sky-200 mb-2">
            Holla Collections Departments
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold text-white">
            Shop by Category
          </h1>
          <p className="text-sm sm:text-base text-white/95 mt-2.5 max-w-2xl leading-relaxed">
            Explore our wide range of everyday essentials sourced directly from
            China to Nigeria — organized by department for effortless browsing.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {categories.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1C34] p-14 text-center">
            <FolderKanban className="h-12 w-12 text-slate-400 dark:text-slate-500 mx-auto mb-3" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              No categories available yet
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-200 mt-1.5 max-w-md mx-auto">
              Categories added from the Holla Collections Admin Dashboard will
              appear here automatically.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0B3B8C] dark:bg-[#1D63DC] hover:bg-[#07265E] text-white text-sm font-semibold transition-colors"
            >
              <span>Browse All Products</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {categories.map((category) => {
              const count = countByCategoryId.get(category.id) || 0;
              return (
                <Link
                  key={category.id}
                  href={`/shop?category=${category.slug}`}
                  className="group rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0F1C34] p-6 hover:border-[#1D63DC]/50 dark:hover:border-sky-400/50 hover:shadow-xl hover:shadow-blue-950/10 dark:hover:shadow-black/40 transition-all flex flex-col"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE] dark:from-[#1D63DC]/25 dark:to-[#0B3B8C]/40 text-[#0B3B8C] dark:text-sky-300 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <CategoryIcon
                        slug={category.slug}
                        name={category.name}
                        className="h-7 w-7"
                      />
                    </div>
                    <span className="px-3 py-1 rounded-full bg-[#EFF6FF] dark:bg-slate-800 text-[#0B3B8C] dark:text-sky-300 text-xs font-bold">
                      {count} {count === 1 ? "item" : "items"}
                    </span>
                  </div>

                  <h2 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-[#0B3B8C] dark:group-hover:text-sky-300 transition-colors">
                    {category.name}
                  </h2>
                  {category.description && (
                    <p className="text-sm text-slate-600 dark:text-slate-200 mt-1.5 leading-relaxed flex-1">
                      {category.description}
                    </p>
                  )}

                  <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-[#0B3B8C] dark:text-sky-300 group-hover:gap-2.5 transition-all">
                    <span>Shop Department</span>
                    <ArrowRight className="h-4 w-4" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
