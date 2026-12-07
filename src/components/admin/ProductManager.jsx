"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import {
  Check,
  Edit3,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  Package,
  Plus,
  Search,
  Sparkles,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { formatNaira } from "@/lib/utils";
import { compressImageForUpload } from "@/lib/imageCompression";
import { confirmAction } from "@/lib/swal";
import { SearchableCategorySelect } from "@/components/admin/SearchableCategorySelect";
import { SearchableVariantPicker } from "@/components/admin/SearchableVariantPicker";
import { ResponsiveMobileCard } from "@/components/admin/ResponsiveMobileCard";
import { TablePagination } from "@/components/admin/TablePagination";

const EMPTY_FORM = {
  id: null,
  name: "",
  description: "",
  price: "",
  compare_at_price: "",
  stock: "1",
  category_id: "",
  images: [],
  sizes: [],
  colors: [],
  is_featured: false,
  is_active: true,
};

export function ProductManager({ initialProducts, categories }) {
  const [products, setProducts] = useState(initialProducts);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category?.name.toLowerCase().includes(q)
    );
  }, [products, search]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedProducts = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredProducts.slice(start, start + PAGE_SIZE);
  }, [filteredProducts, safePage]);

  function openCreateModal() {
    const firstCategory = [...categories].sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { sensitivity: "base" })
    )[0];
    setForm({
      ...EMPTY_FORM,
      category_id: firstCategory?.id || "",
    });
    setModalOpen(true);
  }

  function openEditModal(product) {
    setForm({
      id: product.id,
      name: product.name,
      description: product.description || "",
      price: String(product.price),
      compare_at_price:
        product.compare_at_price !== null
          ? String(product.compare_at_price)
          : "",
      stock: String(product.stock),
      category_id: product.category_id || "",
      images: product.images || [],
      sizes: product.sizes || [],
      colors: product.colors || [],
      is_featured: product.is_featured,
      is_active: product.is_active,
    });
    setModalOpen(true);
  }

  async function handleImageUpload(e) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      const uploaded = [];
      for (const rawFile of Array.from(files)) {
        let readyFile;
        try {
          readyFile = await compressImageForUpload(rawFile);
        } catch (compErr) {
          toast.error(
            compErr instanceof Error
              ? compErr.message
              : `${rawFile.name} exceeds the 4 MB limit.`
          );
          continue;
        }

        const fd = new FormData();
        fd.append("file", readyFile);
        fd.append("folder", "holla-collections/products");

        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (!res.ok) {
          toast.error(data.error || `Failed to upload ${rawFile.name}`);
          continue;
        }
        uploaded.push({ url: data.url, public_id: data.public_id });
      }

      if (uploaded.length > 0) {
        setForm((prev) => ({
          ...prev,
          images: [...prev.images, ...uploaded],
        }));
        toast.success(
          `${uploaded.length} image${uploaded.length > 1 ? "s" : ""} optimized & uploaded`
        );
      }
    } catch {
      toast.error("Image upload failed.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function handleRemoveImage(img) {
    const confirmed = await confirmAction({
      title: "Remove this image?",
      text: "This photo will be removed from this product and deleted from Cloudinary.",
      confirmText: "Yes, remove image",
      icon: "warning",
      isDanger: true,
    });
    if (!confirmed) return;

    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((i) => i.public_id !== img.public_id),
    }));
    if (img.public_id) {
      await fetch("/api/upload", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ public_id: img.public_id }),
      }).catch(() => {});
    }
    toast.success("Image removed");
  }

  function makePrimaryImage(index) {
    if (index === 0) return;
    setForm((prev) => {
      const copy = [...prev.images];
      const [chosen] = copy.splice(index, 1);
      return { ...prev, images: [chosen, ...copy] };
    });
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);

    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      price: Number(form.price),
      compare_at_price: form.compare_at_price
        ? Number(form.compare_at_price)
        : null,
      stock: Number(form.stock || 0),
      category_id: form.category_id || null,
      images: form.images,
      sizes: form.sizes,
      colors: form.colors,
      is_featured: form.is_featured,
      is_active: form.is_active,
    };

    try {
      const url = form.id ? `/api/products/${form.id}` : "/api/products";
      const method = form.id ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Could not save product.");
        return;
      }

      if (form.id) {
        setProducts((prev) =>
          prev.map((p) => (p.id === form.id ? data.product : p))
        );
        toast.success("Product updated!");
      } else {
        setProducts((prev) => [data.product, ...prev]);
        toast.success("Product created!");
      }

      setModalOpen(false);
    } catch {
      toast.error("Network error while saving product.");
    } finally {
      setSaving(false);
    }
  }

  async function handleQuickToggle(product, field) {
    const nextValue = !product[field];
    const res = await fetch(`/api/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: nextValue }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Update failed.");
      return;
    }
    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? data.product : p))
    );
    toast.success("Product updated");
  }

  async function handleDelete(product) {
    const confirmed = await confirmAction({
      title: `Delete "${product.name}"?`,
      text: "This product and all its Cloudinary images will be permanently removed.",
      confirmText: "Yes, delete product",
      icon: "warning",
      isDanger: true,
    });
    if (!confirmed) return;

    const res = await fetch(`/api/products/${product.id}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Could not delete product.");
      return;
    }
    setProducts((prev) => prev.filter((p) => p.id !== product.id));
    toast.success("Product deleted");
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Products
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-200 mt-1">
            Add, edit, price, and organize your inventory. Photos auto-compress
            safely under 4 MB before upload.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#0B3B8C] dark:bg-[#1D63DC] hover:bg-[#07265E] text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add Product</span>
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="h-4 w-4 text-slate-400 dark:text-slate-300 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search products by name or category..."
          className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white dark:bg-[#0F1C34] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D63DC]/35 focus:border-[#1D63DC]"
        />
      </div>

      {filteredProducts.length === 0 ? (
        <div className="bg-white dark:bg-[#0F1C34] rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-12 text-center">
          <Package className="h-12 w-12 text-slate-400 dark:text-slate-500 mx-auto mb-3" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            {search ? "No matching products" : "No products added yet"}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-200 mt-1">
            Click &quot;Add Product&quot; to upload images to Cloudinary and
            publish your first item.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Table (md / >= 768px) */}
          <div className="hidden md:block bg-white dark:bg-[#0F1C34] rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 dark:bg-[#0B1528] text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-200">
                  <tr>
                    <th className="px-5 py-3.5">Product</th>
                    <th className="px-5 py-3.5">Category</th>
                    <th className="px-5 py-3.5">Price</th>
                    <th className="px-5 py-3.5">Stock</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {paginatedProducts.map((product) => (
                    <tr
                      key={product.id}
                      className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="relative h-12 w-12 rounded-xl bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0 border border-slate-200/70 dark:border-slate-700">
                            {product.images?.[0]?.url ? (
                              <Image
                                src={product.images[0].url}
                                alt={product.name}
                                fill
                                sizes="48px"
                                className="object-contain p-0.5"
                              />
                            ) : (
                              <div className="h-full w-full flex items-center justify-center text-slate-400">
                                <Package className="h-5 w-5" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 dark:text-white truncate max-w-xs">
                              {product.name}
                            </p>
                            {(product.sizes?.length > 0 ||
                              product.colors?.length > 0) && (
                              <p className="text-[11px] text-slate-600 dark:text-slate-300 truncate max-w-xs">
                                {[
                                  product.sizes?.length
                                    ? `Sizes: ${product.sizes.join(", ")}`
                                    : null,
                                  product.colors?.length
                                    ? `Colors: ${product.colors.join(", ")}`
                                    : null,
                                ]
                                  .filter(Boolean)
                                  .join(" • ")}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-slate-700 dark:text-slate-200">
                        {product.category?.name || (
                          <span className="text-slate-500 dark:text-slate-300">
                            Other
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-bold text-[#0B3B8C] dark:text-sky-300">
                          {formatNaira(Number(product.price))}
                        </p>
                        {product.compare_at_price && (
                          <p className="text-xs text-slate-400 line-through">
                            {formatNaira(Number(product.compare_at_price))}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            product.stock <= 0
                              ? "bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300"
                              : product.stock <= 3
                                ? "bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300"
                                : "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                          }`}
                        >
                          {product.stock}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              handleQuickToggle(product, "is_active")
                            }
                            title={
                              product.is_active
                                ? "Visible in store (click to hide)"
                                : "Hidden from store (click to publish)"
                            }
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                              product.is_active
                                ? "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30"
                                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                            }`}
                          >
                            {product.is_active ? (
                              <Eye className="h-3 w-3" />
                            ) : (
                              <EyeOff className="h-3 w-3" />
                            )}
                            {product.is_active ? "Active" : "Draft"}
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleQuickToggle(product, "is_featured")
                            }
                            title="Toggle Featured"
                            className={`p-1.5 rounded-full border cursor-pointer ${
                              product.is_featured
                                ? "bg-amber-50 dark:bg-amber-500/20 text-amber-600 dark:text-amber-300 border-amber-200 dark:border-amber-500/30"
                                : "bg-white dark:bg-slate-800 text-slate-300 dark:text-slate-500 border-slate-200 dark:border-slate-700 hover:text-amber-500"
                            }`}
                          >
                            <Star
                              className="h-3.5 w-3.5"
                              fill={
                                product.is_featured ? "currentColor" : "none"
                              }
                            />
                          </button>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(product)}
                            className="p-2 rounded-lg text-slate-600 dark:text-slate-200 hover:text-[#0B3B8C] dark:hover:text-sky-300 hover:bg-[#EFF6FF] dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            aria-label="Edit product"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(product)}
                            className="p-2 rounded-lg text-slate-500 dark:text-slate-300 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors cursor-pointer"
                            aria-label="Delete product"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile 3-Tier Cards (< 768px) */}
          <div className="md:hidden space-y-3">
            {paginatedProducts.map((product) => (
              <ResponsiveMobileCard
                key={product.id}
                avatar={
                  <div className="relative h-11 w-11 rounded-xl bg-slate-100 dark:bg-slate-800 overflow-hidden border border-slate-200/70 dark:border-slate-700">
                    {product.images?.[0]?.url ? (
                      <Image
                        src={product.images[0].url}
                        alt={product.name}
                        fill
                        sizes="44px"
                        className="object-contain p-0.5"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-slate-400">
                        <Package className="h-5 w-5" />
                      </div>
                    )}
                  </div>
                }
                title={product.name}
                subtitle={`/${product.slug}`}
                badge={
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                      product.is_active
                        ? "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    {product.is_active ? "Active" : "Draft"}
                  </span>
                }
                rows={[
                  {
                    label: "Category",
                    value: product.category?.name || "Other",
                  },
                  {
                    label: "Price",
                    value: (
                      <span className="text-[#0B3B8C] dark:text-sky-300">
                        {formatNaira(Number(product.price))}
                      </span>
                    ),
                  },
                  {
                    label: "Stock",
                    value: (
                      <span
                        className={
                          product.stock <= 0
                            ? "text-rose-600 dark:text-rose-400"
                            : product.stock <= 3
                              ? "text-amber-600 dark:text-amber-400"
                              : "text-emerald-600 dark:text-emerald-400"
                        }
                      >
                        {product.stock} unit{product.stock === 1 ? "" : "s"}
                      </span>
                    ),
                  },
                  ...(product.sizes?.length || product.colors?.length
                    ? [
                        {
                          label: "Variants",
                          value: [
                            product.sizes?.length
                              ? `${product.sizes.length} sizes`
                              : null,
                            product.colors?.length
                              ? `${product.colors.length} colors`
                              : null,
                          ]
                            .filter(Boolean)
                            .join(" • "),
                        },
                      ]
                    : []),
                ]}
                actions={
                  <>
                    <button
                      type="button"
                      onClick={() => handleQuickToggle(product, "is_active")}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      {product.is_active ? (
                        <EyeOff className="h-3.5 w-3.5" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" />
                      )}
                      <span>{product.is_active ? "Hide" : "Publish"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleQuickToggle(product, "is_featured")}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                        product.is_featured
                          ? "bg-amber-50 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30"
                          : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-200"
                      }`}
                    >
                      <Star
                        className="h-3.5 w-3.5"
                        fill={product.is_featured ? "currentColor" : "none"}
                      />
                      <span>{product.is_featured ? "Featured" : "Feature"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditModal(product)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#EFF6FF] dark:bg-[#1D63DC]/20 text-[#0B3B8C] dark:text-sky-200 text-xs font-bold cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(product)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-300 text-xs font-bold cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Delete</span>
                    </button>
                  </>
                }
              />
            ))}
          </div>

          <TablePagination
            currentPage={safePage}
            totalItems={filteredProducts.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        </>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#0F1C34] border border-transparent dark:border-slate-800 rounded-2xl sm:rounded-3xl shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {form.id ? "Edit Product" : "Add New Product"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-full text-slate-500 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={handleSave}
              className="flex-1 overflow-y-auto p-6 space-y-5"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-bold text-slate-800 dark:text-white">
                    Product Images (Cloudinary)
                  </label>
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-300">
                    Auto-compressed • Max 4 MB each
                  </span>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                  {form.images.map((img, idx) => (
                    <div
                      key={img.public_id || img.url}
                      className="relative aspect-square rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 group"
                    >
                      <Image
                        src={img.url}
                        alt="Product preview"
                        fill
                        sizes="140px"
                        className="object-contain p-1"
                      />
                      {idx === 0 && (
                        <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded-full bg-[#0B3B8C] text-white text-[10px] font-bold">
                          Primary
                        </span>
                      )}
                      <div className="absolute top-1.5 right-1.5 flex gap-1">
                        {idx > 0 && (
                          <button
                            type="button"
                            onClick={() => makePrimaryImage(idx)}
                            title="Make primary image"
                            className="p-1 rounded-full bg-white/90 text-[#0B3B8C] hover:bg-white shadow-xs cursor-pointer"
                          >
                            <Check className="h-3 w-3" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(img)}
                          title="Remove image"
                          className="p-1 rounded-full bg-rose-600 text-white hover:bg-rose-700 shadow-xs cursor-pointer"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ))}

                  <label className="aspect-square rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-600 hover:border-[#1D63DC] dark:hover:border-sky-400 hover:bg-[#EFF6FF]/40 dark:hover:bg-slate-800/50 flex flex-col items-center justify-center text-center p-2 cursor-pointer transition-colors">
                    {uploading ? (
                      <>
                        <Loader2 className="h-6 w-6 text-[#0B3B8C] dark:text-sky-300 animate-spin mb-1" />
                        <span className="text-[10px] font-semibold text-slate-600 dark:text-slate-200">
                          Optimizing...
                        </span>
                      </>
                    ) : (
                      <>
                        <ImagePlus className="h-6 w-6 text-[#0B3B8C] dark:text-sky-300 mb-1" />
                        <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-200">
                          Upload
                        </span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      disabled={uploading}
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, name: e.target.value }))
                    }
                    placeholder="e.g. Classic Leather Tote Bag"
                    className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#0A1324] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#1D63DC]/35"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                    Category
                  </label>
                  <SearchableCategorySelect
                    categories={categories}
                    value={form.category_id}
                    onChange={(nextCategoryId) =>
                      setForm((prev) => ({
                        ...prev,
                        category_id: nextCategoryId,
                      }))
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                    Stock Quantity *
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={form.stock}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, stock: e.target.value }))
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#0A1324] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#1D63DC]/35"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                    Selling Price (₦) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    required
                    value={form.price}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, price: e.target.value }))
                    }
                    placeholder="e.g. 25000"
                    className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#0A1324] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#1D63DC]/35"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                    Old / Compare-at Price (₦, Optional)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={form.compare_at_price}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        compare_at_price: e.target.value,
                      }))
                    }
                    placeholder="e.g. 32000"
                    className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#0A1324] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#1D63DC]/35"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Highlight quality, materials, dimensions, or usage details..."
                  className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#0A1324] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#1D63DC]/35"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                <SearchableVariantPicker
                  mode="sizes"
                  label="Sizes"
                  values={form.sizes}
                  onChange={(nextSizes) =>
                    setForm((prev) => ({ ...prev, sizes: nextSizes }))
                  }
                />

                <SearchableVariantPicker
                  mode="colors"
                  label="Colors"
                  values={form.colors}
                  onChange={(nextColors) =>
                    setForm((prev) => ({ ...prev, colors: nextColors }))
                  }
                />
              </div>

              <div className="flex flex-wrap gap-6 pt-2">
                <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-100 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        is_active: e.target.checked,
                      }))
                    }
                    className="rounded border-slate-300 text-[#0B3B8C] focus:ring-[#1D63DC]"
                  />
                  <span>Active (visible in store)</span>
                </label>

                <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-100 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        is_featured: e.target.checked,
                      }))
                    }
                    className="rounded border-slate-300 text-[#0B3B8C] focus:ring-[#1D63DC]"
                  />
                  <Sparkles className="h-4 w-4 text-amber-400" />
                  <span>Featured on Home Page</span>
                </label>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 rounded-full border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-600 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#0B3B8C] dark:bg-[#1D63DC] hover:bg-[#07265E] disabled:opacity-60 text-white text-sm font-bold cursor-pointer"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>{form.id ? "Save Changes" : "Create Product"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
