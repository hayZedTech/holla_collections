"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search, Tag, X } from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";

export function SearchableCategorySelect({
  categories = [],
  value = "",
  onChange,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  const sortedCategories = useMemo(
    () =>
      [...categories].sort((a, b) =>
        a.name.localeCompare(b.name, undefined, { sensitivity: "base" })
      ),
    [categories]
  );

  const selectedCategory = useMemo(
    () => sortedCategories.find((cat) => cat.id === value) || null,
    [sortedCategories, value]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sortedCategories;
    return sortedCategories.filter(
      (cat) =>
        cat.name.toLowerCase().includes(q) ||
        (cat.description && cat.description.toLowerCase().includes(q))
    );
  }, [sortedCategories, query]);

  const showOtherOption =
    !query.trim() || "other".includes(query.trim().toLowerCase());

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 20);

    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }

    function handleKeyDown(e) {
      if (e.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  function handleSelect(nextId) {
    onChange(nextId);
    setOpen(false);
    setQuery("");
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0A1324] text-left text-sm flex items-center justify-between gap-2 focus:outline-none focus:ring-2 focus:ring-[#1D63DC]/35 focus:border-[#1D63DC] cursor-pointer"
      >
        <span className="flex items-center gap-2 min-w-0">
          {selectedCategory ? (
            <>
              <CategoryIcon
                slug={selectedCategory.slug}
                name={selectedCategory.name}
                className="h-4 w-4 text-[#0B3B8C] dark:text-sky-300 shrink-0"
              />
              <span className="font-medium text-slate-900 dark:text-white truncate">
                {selectedCategory.name}
              </span>
            </>
          ) : (
            <>
              <Tag className="h-4 w-4 text-slate-400 dark:text-slate-300 shrink-0" />
              <span className="font-medium text-slate-700 dark:text-slate-200 truncate">
                Other
              </span>
            </>
          )}
        </span>

        <span className="flex items-center gap-1 shrink-0">
          {selectedCategory && (
            <span
              role="button"
              tabIndex={0}
              onClick={(e) => {
                e.stopPropagation();
                handleSelect("");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.stopPropagation();
                  handleSelect("");
                }
              }}
              title="Reset to Other"
              className="p-0.5 rounded-full text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-3.5 w-3.5" />
            </span>
          )}
          <ChevronDown
            className={`h-4 w-4 text-slate-400 transition-transform ${
              open ? "rotate-180" : ""
            }`}
          />
        </span>
      </button>

      {open && (
        <div className="absolute left-0 right-0 mt-1.5 z-50 rounded-2xl bg-white dark:bg-[#0F1C34] border border-slate-200 dark:border-slate-700 shadow-xl overflow-hidden">
          <div className="p-2.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1528]">
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-slate-400 dark:text-slate-300 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search category..."
                className="w-full pl-8 pr-7 py-2 rounded-xl bg-white dark:bg-[#0A1324] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 text-xs focus:outline-none focus:ring-2 focus:ring-[#1D63DC]/35"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          <ul className="max-h-56 overflow-y-auto p-1.5 space-y-0.5">
            {filtered.map((cat) => {
              const isSelected = cat.id === value;
              return (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(cat.id)}
                    className={`w-full px-3 py-2 rounded-xl text-left text-xs sm:text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-[#EFF6FF] dark:bg-[#1D63DC]/25 text-[#0B3B8C] dark:text-sky-200 font-semibold"
                        : "text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70"
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <CategoryIcon
                        slug={cat.slug}
                        name={cat.name}
                        className="h-4 w-4 text-[#0B3B8C] dark:text-sky-300 shrink-0"
                      />
                      <span className="truncate">{cat.name}</span>
                    </span>
                    {isSelected && <Check className="h-4 w-4 shrink-0" />}
                  </button>
                </li>
              );
            })}

            {showOtherOption && (
              <li className="pt-1 mt-1 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => handleSelect("")}
                  className={`w-full px-3 py-2 rounded-xl text-left text-xs sm:text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    !value
                      ? "bg-[#EFF6FF] dark:bg-[#1D63DC]/25 text-[#0B3B8C] dark:text-sky-200 font-semibold"
                      : "text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Tag className="h-4 w-4 text-slate-400 dark:text-slate-300 shrink-0" />
                    <span>Other</span>
                  </span>
                  {!value && <Check className="h-4 w-4 shrink-0" />}
                </button>
              </li>
            )}

            {filtered.length === 0 && !showOtherOption && (
              <li className="px-3 py-4 text-center text-xs text-slate-500 dark:text-slate-300">
                No category matches &quot;{query}&quot;
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
