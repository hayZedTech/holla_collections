"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Plus, Search, Sparkles, X } from "lucide-react";
import {
  COLOR_PRESETS,
  getColorSwatch,
  SIZE_PRESET_GROUPS,
  SIZE_QUICK_BUNDLES,
} from "@/lib/utils";

/**
 * Multi-select searchable dropdown + quick pick + manual add for Sizes or Colors.
 * mode: "sizes" | "colors"
 */
export function SearchableVariantPicker({
  mode = "sizes",
  values = [],
  onChange,
  label,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  const isColorMode = mode === "colors";

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 20);

    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    function handleKeyDown(e) {
      if (e.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  function toggleValue(item) {
    const exists = values.some((v) => v.toLowerCase() === item.toLowerCase());
    if (exists) {
      onChange(values.filter((v) => v.toLowerCase() !== item.toLowerCase()));
    } else {
      onChange([...values, item]);
    }
  }

  function addManual(raw) {
    const tokens = String(raw || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (tokens.length === 0) return;

    const merged = [...values];
    for (const token of tokens) {
      if (!merged.some((v) => v.toLowerCase() === token.toLowerCase())) {
        merged.push(token);
      }
    }
    onChange(merged);
    setQuery("");
  }

  function applyQuickBundle(bundleValues) {
    const merged = [...values];
    for (const val of bundleValues) {
      if (!merged.some((v) => v.toLowerCase() === val.toLowerCase())) {
        merged.push(val);
      }
    }
    onChange(merged);
  }

  const normalizedQuery = query.trim().toLowerCase();

  const filteredColors = useMemo(() => {
    if (!normalizedQuery) return COLOR_PRESETS;
    return COLOR_PRESETS.filter((c) =>
      c.name.toLowerCase().includes(normalizedQuery)
    );
  }, [normalizedQuery]);

  const filteredSizeGroups = useMemo(() => {
    if (!normalizedQuery) return SIZE_PRESET_GROUPS;
    return SIZE_PRESET_GROUPS.map((grp) => ({
      ...grp,
      items: grp.items.filter(
        (item) =>
          item.toLowerCase().includes(normalizedQuery) ||
          grp.group.toLowerCase().includes(normalizedQuery)
      ),
    })).filter((grp) => grp.items.length > 0);
  }, [normalizedQuery]);

  const exactPresetMatch = useMemo(() => {
    if (!normalizedQuery) return true;
    if (isColorMode) {
      return COLOR_PRESETS.some(
        (c) => c.name.toLowerCase() === normalizedQuery
      );
    }
    return SIZE_PRESET_GROUPS.some((grp) =>
      grp.items.some((item) => item.toLowerCase() === normalizedQuery)
    );
  }, [isColorMode, normalizedQuery]);

  return (
    <div ref={containerRef} className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100">
          {label}{" "}
          <span className="text-xs font-normal text-slate-400">(Optional)</span>
        </label>
        {values.length > 0 && (
          <button
            type="button"
            onClick={() => onChange([])}
            className="text-[11px] font-semibold text-rose-500 hover:underline cursor-pointer"
          >
            Clear ({values.length})
          </button>
        )}
      </div>

      {/* Trigger */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0A1324] text-left text-xs sm:text-sm flex items-center justify-between gap-2 focus:outline-none focus:ring-2 focus:ring-[#1D63DC]/35 focus:border-[#1D63DC] cursor-pointer"
        >
          <span className="text-slate-600 dark:text-slate-200 truncate">
            {values.length > 0
              ? `${values.length} ${isColorMode ? "color" : "size"}${values.length > 1 ? "s" : ""} selected — click to add/edit`
              : isColorMode
                ? "Pick colors or add custom..."
                : "Pick sizes or add custom..."}
          </span>
          <ChevronDown
            className={`h-4 w-4 text-slate-400 shrink-0 transition-transform ${
              open ? "rotate-180" : ""
            }`}
          />
        </button>

        {/* Dropdown Popover */}
        {open && (
          <div className="absolute left-0 right-0 mt-1.5 z-50 rounded-2xl bg-white dark:bg-[#0F1C34] border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden">
            {/* Search & Manual Add Input */}
            <div className="p-2.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0B1528] space-y-2">
              <div className="flex items-center gap-1.5">
                <div className="relative flex-1">
                  <Search className="h-3.5 w-3.5 text-slate-400 dark:text-slate-300 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addManual(query);
                      }
                    }}
                    placeholder={
                      isColorMode
                        ? "Search color or type custom (e.g. Champagne)..."
                        : "Search size or type custom (e.g. 42.5, 5XL)..."
                    }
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

                {query.trim() && (
                  <button
                    type="button"
                    onClick={() => addManual(query)}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#0B3B8C] dark:bg-[#1D63DC] hover:bg-[#07265E] text-white text-xs font-bold shrink-0 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add</span>
                  </button>
                )}
              </div>

              {/* One-click quick bundles for sizes */}
              {!isColorMode && !query.trim() && (
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {SIZE_QUICK_BUNDLES.map((bundle) => (
                    <button
                      key={bundle.label}
                      type="button"
                      onClick={() => applyQuickBundle(bundle.values)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EFF6FF] dark:bg-[#1D63DC]/20 hover:bg-[#0B3B8C] dark:hover:bg-[#1D63DC] text-[#0B3B8C] dark:text-sky-200 hover:text-white text-[10px] font-bold transition-colors cursor-pointer"
                    >
                      <Sparkles className="h-2.5 w-2.5" />
                      <span>+ {bundle.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Options List */}
            <div className="max-h-60 overflow-y-auto p-3 space-y-3">
              {query.trim() && !exactPresetMatch && (
                <button
                  type="button"
                  onClick={() => addManual(query)}
                  className="w-full px-3 py-2 rounded-xl bg-[#EFF6FF] dark:bg-[#1D63DC]/20 text-[#0B3B8C] dark:text-sky-200 text-xs font-bold flex items-center gap-2 hover:bg-blue-100 dark:hover:bg-[#1D63DC]/30 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>
                    Add custom {isColorMode ? "color" : "size"}: &quot;
                    {query.trim()}&quot;
                  </span>
                </button>
              )}

              {isColorMode ? (
                <div className="grid grid-cols-2 gap-1.5">
                  {filteredColors.map((color) => {
                    const selected = values.some(
                      (v) => v.toLowerCase() === color.name.toLowerCase()
                    );
                    return (
                      <button
                        key={color.name}
                        type="button"
                        onClick={() => toggleValue(color.name)}
                        className={`px-2.5 py-2 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 border transition-all cursor-pointer ${
                          selected
                            ? "bg-[#EFF6FF] dark:bg-[#1D63DC]/25 border-[#1D63DC] text-[#0B3B8C] dark:text-sky-200"
                            : "bg-white dark:bg-[#0A1324] border-slate-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-100 hover:border-blue-300"
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <span
                            className="h-4 w-4 rounded-full border border-black/15 shrink-0 shadow-2xs"
                            style={{ background: color.hex }}
                          />
                          <span className="truncate">{color.name}</span>
                        </span>
                        {selected && (
                          <Check className="h-3.5 w-3.5 text-[#0B3B8C] dark:text-sky-300 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                filteredSizeGroups.map((group) => (
                  <div key={group.group} className="space-y-1.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-300">
                      {group.group}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {group.items.map((item) => {
                        const selected = values.some(
                          (v) => v.toLowerCase() === item.toLowerCase()
                        );
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => toggleValue(item)}
                            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                              selected
                                ? "bg-[#0B3B8C] dark:bg-[#1D63DC] border-[#0B3B8C] dark:border-[#1D63DC] text-white"
                                : "bg-white dark:bg-[#0A1324] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-100 hover:border-[#1D63DC]"
                            }`}
                          >
                            {item}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="px-3 py-2 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1528] flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-300">
              <span>Tip: You can separate multiple custom entries with commas</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="font-bold text-[#0B3B8C] dark:text-sky-300 hover:underline cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Selected Chips */}
      {values.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {values.map((val) => (
            <span
              key={val}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#EFF6FF] dark:bg-[#1D63DC]/20 text-[#0B3B8C] dark:text-sky-200 text-xs font-semibold border border-blue-200/70 dark:border-sky-500/30"
            >
              {isColorMode && (
                <span
                  className="h-3 w-3 rounded-full border border-black/15 shrink-0"
                  style={{ background: getColorSwatch(val) }}
                />
              )}
              <span>{val}</span>
              <button
                type="button"
                onClick={() => toggleValue(val)}
                className="hover:text-rose-500 cursor-pointer"
                aria-label={`Remove ${val}`}
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
