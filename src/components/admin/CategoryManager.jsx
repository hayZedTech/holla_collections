"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  Edit3,
  FolderKanban,
  Library,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { CATEGORY_LIBRARY } from "@/lib/utils";
import { CategoryIcon } from "@/components/CategoryIcon";
import { confirmAction } from "@/lib/swal";

const EMPTY_FORM = {
  id: null,
  name: "",
  description: "",
};

export function CategoryManager({ initialCategories }) {
  const [categories, setCategories] = useState(initialCategories);
  const [modalOpen, setModalOpen] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [librarySearch, setLibrarySearch] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [togglingSlug, setTogglingSlug] = useState(null);

  const activeBySlug = useMemo(
    () => new Map(categories.map((c) => [c.slug, c])),
    [categories]
  );

  const filteredLibrary = useMemo(() => {
    const sorted = [...CATEGORY_LIBRARY].sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { sensitivity: "base" })
    );
    const q = librarySearch.trim().toLowerCase();
    if (!q) return sorted;
    return sorted.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q)
    );
  }, [librarySearch]);

  function openCreate() {
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEdit(cat) {
    setForm({
      id: cat.id,
      name: cat.name,
      description: cat.description || "",
    });
    setModalOpen(true);
  }

  async function refreshCategories() {
    const listRes = await fetch("/api/categories");
    const listData = await listRes.json();
    if (listRes.ok && listData.categories) {
      setCategories(listData.categories);
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const url = form.id ? `/api/categories/${form.id}` : "/api/categories";
      const method = form.id ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          description: form.description.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not save category");
        return;
      }

      if (form.id) {
        setCategories((prev) =>
          prev
            .map((c) => (c.id === form.id ? data.category : c))
            .sort((a, b) =>
              a.name.localeCompare(b.name, undefined, { sensitivity: "base" })
            )
        );
        toast.success("Category updated");
      } else {
        setCategories((prev) =>
          [...prev, data.category].sort((a, b) =>
            a.name.localeCompare(b.name, undefined, { sensitivity: "base" })
          )
        );
        toast.success("Category created");
      }
      setModalOpen(false);
    } catch {
      toast.error("Network error while saving category");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(cat) {
    const confirmed = await confirmAction({
      title: `Remove "${cat.name}"?`,
      text: "Products in this category will remain in your store under Other.",
      confirmText: "Yes, remove category",
      icon: "warning",
      isDanger: true,
    });
    if (!confirmed) return;

    const res = await fetch(`/api/categories/${cat.id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Could not delete category");
      return;
    }
    setCategories((prev) => prev.filter((c) => c.id !== cat.id));
    toast.success(`Removed "${cat.name}"`);
  }

  async function handleToggleLibraryCategory(libCat) {
    const existing = activeBySlug.get(libCat.slug);
    if (existing) {
      const confirmed = await confirmAction({
        title: `Remove "${libCat.name}"?`,
        text: "This will remove the category from your storefront. You can add it back anytime.",
        confirmText: "Yes, remove",
        icon: "warning",
        isDanger: true,
      });
      if (!confirmed) return;
    }

    setTogglingSlug(libCat.slug);
    try {
      if (existing) {
        const res = await fetch(`/api/categories/${existing.id}`, {
          method: "DELETE",
        });
        if (!res.ok) {
          toast.error("Could not remove category");
          return;
        }
        setCategories((prev) => prev.filter((c) => c.id !== existing.id));
        toast.success(`Removed "${libCat.name}" from store`);
      } else {
        const res = await fetch("/api/categories", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(libCat),
        });
        const data = await res.json();
        if (!res.ok) {
          toast.error(data.error || "Could not add category");
          return;
        }
        setCategories((prev) => [...prev, data.category]);
        toast.success(`Added "${libCat.name}" to store`);
      }
    } catch {
      toast.error("Network error updating category");
    } finally {
      setTogglingSlug(null);
    }
  }

  async function handleSeedAllLibrary() {
    setSeeding(true);
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "seed_all" }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not populate categories");
        return;
      }
      await refreshCategories();
      toast.success("All 20 store categories populated!");
    } catch {
      toast.error("Failed to populate categories");
    } finally {
      setSeeding(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Categories
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-200 mt-1">
            Icons are assigned automatically — no image uploads needed. Pick
            from the Category Library or create your own.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => setLibraryOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#EFF6FF] dark:bg-[#1D63DC]/20 hover:bg-blue-100 dark:hover:bg-[#1D63DC]/30 text-[#0B3B8C] dark:text-sky-200 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
          >
            <Library className="h-4 w-4" />
            <span>Category Library ({CATEGORY_LIBRARY.length})</span>
          </button>

          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B3B8C] dark:bg-[#1D63DC] hover:bg-[#07265E] text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Custom Category</span>
          </button>
        </div>
      </div>

      {categories.length === 0 ? (
        <div className="bg-white dark:bg-[#0F1C34] rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 p-12 text-center space-y-4">
          <FolderKanban className="h-12 w-12 text-slate-400 dark:text-slate-500 mx-auto" />
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              No categories in your store yet
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-200 mt-1 max-w-md mx-auto">
              Open the Category Library to toggle on any of our 20 pre-built
              departments, or populate all 20 in one click.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeedAllLibrary}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B3B8C] dark:bg-[#1D63DC] hover:bg-[#07265E] text-white text-sm font-bold cursor-pointer"
            >
              {seeding ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              <span>Populate All 20 Categories</span>
            </button>
            <button
              type="button"
              onClick={() => setLibraryOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-100 text-sm font-semibold cursor-pointer"
            >
              <Library className="h-4 w-4" />
              <span>Pick from Library</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="bg-white dark:bg-[#0F1C34] rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 flex items-center gap-4 shadow-xs"
            >
              <div className="h-13 w-13 rounded-2xl bg-[#EFF6FF] dark:bg-[#1D63DC]/20 text-[#0B3B8C] dark:text-sky-300 shrink-0 flex items-center justify-center">
                <CategoryIcon
                  slug={cat.slug}
                  name={cat.name}
                  className="h-6 w-6"
                />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-slate-900 dark:text-white truncate">
                  {cat.name}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-200 line-clamp-2 mt-0.5">
                  {cat.description || `/${cat.slug}`}
                </p>
              </div>
              <div className="flex flex-col gap-1">
                <button
                  type="button"
                  onClick={() => openEdit(cat)}
                  className="p-1.5 rounded-lg text-slate-600 dark:text-slate-200 hover:text-[#0B3B8C] dark:hover:text-sky-300 hover:bg-[#EFF6FF] dark:hover:bg-slate-800 cursor-pointer"
                  aria-label="Edit category"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(cat)}
                  className="p-1.5 rounded-lg text-slate-400 dark:text-slate-300 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/15 cursor-pointer"
                  aria-label="Delete category"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Category Library Modal — Add or Remove any category in one click */}
      {libraryOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#0F1C34] border border-transparent dark:border-slate-800 rounded-3xl shadow-2xl w-full max-w-3xl max-h-[88vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Category Library
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-200">
                  Click any category to add or remove it from your live store.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLibraryOpen(false)}
                className="p-2 rounded-full text-slate-500 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="px-6 py-3.5 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-slate-50/70 dark:bg-[#0B1528]">
              <div className="relative flex-1">
                <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={librarySearch}
                  onChange={(e) => setLibrarySearch(e.target.value)}
                  placeholder="Search 20 ready-made categories..."
                  className="w-full pl-9 pr-4 py-2 rounded-full bg-white dark:bg-[#0F1C34] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#1D63DC]/35"
                />
              </div>
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeedAllLibrary}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#0B3B8C] dark:bg-[#1D63DC] hover:bg-[#07265E] text-white text-xs font-bold cursor-pointer shrink-0"
              >
                {seeding ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
                <span>Add All 20</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredLibrary.map((libCat) => {
                const isAdded = activeBySlug.has(libCat.slug);
                const busy = togglingSlug === libCat.slug;
                return (
                  <div
                    key={libCat.slug}
                    className={`rounded-2xl border p-4 flex items-start gap-3.5 transition-all ${
                      isAdded
                        ? "border-[#1D63DC]/40 bg-[#EFF6FF]/60 dark:bg-[#1D63DC]/15"
                        : "border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A1324]"
                    }`}
                  >
                    <div className="h-10 w-10 rounded-xl bg-[#EFF6FF] dark:bg-[#1D63DC]/25 text-[#0B3B8C] dark:text-sky-300 flex items-center justify-center shrink-0">
                      <CategoryIcon
                        slug={libCat.slug}
                        name={libCat.name}
                        className="h-5 w-5"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {libCat.name}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 line-clamp-2">
                        {libCat.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleToggleLibraryCategory(libCat)}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold transition-colors shrink-0 cursor-pointer ${
                        isAdded
                          ? "bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-200 hover:bg-rose-100 dark:hover:bg-rose-500/25 hover:text-rose-700 dark:hover:text-rose-200"
                          : "bg-[#0B3B8C] dark:bg-[#1D63DC] text-white hover:bg-[#07265E]"
                      }`}
                    >
                      {busy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : isAdded ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Added</span>
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" />
                          <span>Add</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Custom Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#0F1C34] border border-transparent dark:border-slate-800 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {form.id ? "Edit Category" : "Create Custom Category"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-full text-slate-500 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="e.g. Wristwatches & Eyewear"
                  className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#0A1324] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#1D63DC]/35"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  Description (Optional)
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Short description for this department"
                  className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#0A1324] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#1D63DC]/35"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-full border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-600 dark:text-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B3B8C] dark:bg-[#1D63DC] hover:bg-[#07265E] text-white text-sm font-bold cursor-pointer"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>{form.id ? "Save Changes" : "Create Category"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
