"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Check,
  ExternalLink,
  Heart,
  Maximize2,
  Minus,
  Plus,
  Share2,
  ShoppingBag,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { formatNaira, getColorSwatch } from "@/lib/utils";
import { ImageLightbox } from "@/components/store/ImageLightbox";

export function QuickViewModal({ product, onClose }) {
  const { items: cartItems, addItem, updateQuantity, openCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const images = product.images || [];
  const sizes = product.sizes || [];
  const colors = product.colors || [];

  const [activeIdx, setActiveIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState(sizes[0] || null);
  const [selectedColor, setSelectedColor] = useState(colors[0] || null);
  const [quantity, setQuantity] = useState(1);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const outOfStock = product.stock <= 0;
  const liked = isWishlisted(product.id);
  const activeImage = images[activeIdx]?.url || null;
  const hasDiscount =
    product.compare_at_price && product.compare_at_price > product.price;

  const variantKey = `${product.id}::${selectedSize ?? ""}::${selectedColor ?? ""}`;
  const inCartQty =
    cartItems.find((i) => i.key === variantKey)?.quantity || 0;
  const isInCart = inCartQty > 0;

  function handleAddToCart() {
    if (outOfStock) return;
    if (isInCart) {
      onClose();
      openCart();
      return;
    }
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: Number(product.price),
      image: images[0]?.url ?? null,
      selectedSize,
      selectedColor,
      quantity,
      maxStock: product.stock,
    });
    onClose();
  }

  async function handleShare() {
    const url = `${window.location.origin}/product/${product.slug}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: product.name,
          text: `Check out ${product.name} at Holla Collections (${formatNaira(
            Number(product.price)
          )})`,
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success("Product link copied to share!");
      }
    } catch {
      // User cancelled native share
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative bg-white dark:bg-[#0F1C34] border border-slate-200/80 dark:border-slate-800 rounded-3xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto grid grid-cols-1 md:grid-cols-12"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/90 dark:bg-slate-800/90 text-slate-600 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 shadow-xs cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Left Image Column — complete uncropped image + tap to zoom */}
        <div className="md:col-span-6 p-5 bg-slate-50/70 dark:bg-[#0B1528] flex flex-col gap-3">
          <div
            onClick={() => activeImage && setLightboxOpen(true)}
            className={`relative aspect-square rounded-2xl overflow-hidden bg-white dark:bg-[#0A1324] border border-slate-200/70 dark:border-slate-700 ${
              activeImage ? "cursor-zoom-in group" : ""
            }`}
          >
            {activeImage ? (
              <>
                <Image
                  src={activeImage}
                  alt={product.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 400px"
                  className="object-contain p-2"
                />
                <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-900/75 text-white text-[11px] font-semibold backdrop-blur-xs">
                  <Maximize2 className="h-3 w-3" />
                  <span>Preview</span>
                </span>
              </>
            ) : (
              <div className="h-full w-full flex items-center justify-center text-slate-400">
                <ShoppingBag className="h-12 w-12" />
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {images.map((img, idx) => (
                <button
                  key={img.public_id || img.url}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`relative h-14 w-14 rounded-xl overflow-hidden border-2 bg-white dark:bg-[#0A1324] shrink-0 cursor-pointer ${
                    idx === activeIdx
                      ? "border-[#0B3B8C] dark:border-sky-400"
                      : "border-slate-200 dark:border-slate-700"
                  }`}
                >
                  <Image
                    src={img.url}
                    alt={`${product.name} ${idx + 1}`}
                    fill
                    sizes="56px"
                    className="object-contain p-0.5"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Details Column */}
        <div className="md:col-span-6 p-6 flex flex-col">
          {product.category && (
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#1D63DC] dark:text-sky-300">
              {product.category.name}
            </span>
          )}

          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1 pr-8">
            {product.name}
          </h2>

          <div className="mt-3 flex flex-wrap items-baseline gap-2.5">
            <span className="text-2xl font-bold text-[#0B3B8C] dark:text-sky-300">
              {formatNaira(Number(product.price))}
            </span>
            {hasDiscount && (
              <span className="text-sm text-slate-400 line-through">
                {formatNaira(Number(product.compare_at_price))}
              </span>
            )}
            <span
              className={`ml-auto px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                outOfStock
                  ? "bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300"
                  : product.stock <= 3
                    ? "bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300"
                    : "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
              }`}
            >
              {outOfStock
                ? "Out of Stock"
                : product.stock <= 3
                  ? `Only ${product.stock} left!`
                  : `${product.stock} in stock`}
            </span>
          </div>

          {product.description && (
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-200 mt-3 line-clamp-3 leading-relaxed">
              {product.description}
            </p>
          )}

          {/* Sizes */}
          {sizes.length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-bold text-slate-800 dark:text-white mb-2">
                Size:{" "}
                <span className="text-[#1D63DC] dark:text-sky-300">
                  {selectedSize}
                </span>
              </p>
              <div className="flex flex-wrap gap-1.5">
                {sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      selectedSize === size
                        ? "bg-[#0B3B8C] dark:bg-[#1D63DC] text-white border-[#0B3B8C] dark:border-[#1D63DC]"
                        : "bg-white dark:bg-[#0A1324] text-slate-700 dark:text-slate-100 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Colors with real swatches */}
          {colors.length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-bold text-slate-800 dark:text-white mb-2">
                Color:{" "}
                <span className="text-[#1D63DC] dark:text-sky-300">
                  {selectedColor}
                </span>
              </p>
              <div className="flex flex-wrap gap-1.5">
                {colors.map((color) => {
                  const active = selectedColor === color;
                  const swatch = getColorSwatch(color);
                  return (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                        active
                          ? "bg-[#0B3B8C] dark:bg-[#1D63DC] text-white border-[#0B3B8C] dark:border-[#1D63DC]"
                          : "bg-white dark:bg-[#0A1324] text-slate-700 dark:text-slate-100 border-slate-200 dark:border-slate-700"
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-black/15 shrink-0"
                        style={{ background: swatch }}
                      />
                      <span>{color}</span>
                      {active && <Check className="h-3 w-3" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity + Add to Cart */}
          <div className="mt-6 flex items-center gap-2.5">
            <div className="inline-flex items-center rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A1324] px-1.5 py-1">
              <button
                type="button"
                disabled={isInCart ? outOfStock : quantity <= 1 || outOfStock}
                onClick={() => {
                  if (isInCart) {
                    updateQuantity(variantKey, inCartQty - 1);
                  } else {
                    setQuantity((q) => Math.max(1, q - 1));
                  }
                }}
                className="p-1.5 text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer"
                aria-label="Decrease quantity"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="px-2.5 text-xs font-bold text-slate-900 dark:text-white">
                {isInCart ? inCartQty : quantity}
              </span>
              <button
                type="button"
                disabled={
                  outOfStock ||
                  (isInCart
                    ? inCartQty >= product.stock
                    : quantity >= product.stock)
                }
                onClick={() => {
                  if (isInCart) {
                    updateQuantity(variantKey, inCartQty + 1);
                  } else {
                    setQuantity((q) => Math.min(product.stock, q + 1));
                  }
                }}
                className="p-1.5 text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer"
                aria-label="Increase quantity"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              disabled={outOfStock}
              onClick={handleAddToCart}
              className={`flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white text-sm font-bold transition-colors cursor-pointer ${
                isInCart
                  ? "bg-emerald-600 hover:bg-emerald-700"
                  : "bg-[#0B3B8C] dark:bg-[#1D63DC] hover:bg-[#07265E]"
              }`}
            >
              {isInCart ? (
                <>
                  <Check className="h-4 w-4 stroke-[2.5]" />
                  <span>View Cart ({inCartQty})</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" />
                  <span>{outOfStock ? "Out of Stock" : "Add to Cart"}</span>
                </>
              )}
            </button>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const added = toggleWishlist(product);
                  toast.success(
                    added ? "Saved to your wishlist" : "Removed from wishlist"
                  );
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border font-semibold transition-colors cursor-pointer ${
                  liked
                    ? "bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-200 dark:border-rose-500/30"
                    : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-200 hover:text-rose-500"
                }`}
              >
                <Heart className={`h-3.5 w-3.5 ${liked ? "fill-current" : ""}`} />
                <span>{liked ? "Saved" : "Save"}</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-200 hover:text-[#0B3B8C] dark:hover:text-sky-300 font-semibold cursor-pointer"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span>Share</span>
              </button>
            </div>

            <Link
              href={`/product/${product.slug}`}
              onClick={onClose}
              className="inline-flex items-center gap-1 font-bold text-[#0B3B8C] dark:text-sky-300 hover:underline"
            >
              <span>Full Details</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {lightboxOpen && (
        <ImageLightbox
          images={images}
          initialIndex={activeIdx}
          title={product.name}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </div>
  );
}
