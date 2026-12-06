"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Eye,
  Flame,
  Heart,
  Share2,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { formatNaira, getColorSwatch } from "@/lib/utils";
import { QuickViewModal } from "@/components/store/QuickViewModal";

export function ProductCard({ product }) {
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const [quickViewOpen, setQuickViewOpen] = useState(false);

  const primaryImage = product.images?.[0]?.url ?? null;
  const secondaryImage = product.images?.[1]?.url ?? null;
  const sizes = product.sizes || [];
  const colors = product.colors || [];
  const hasVariants = sizes.length > 0 || colors.length > 0;
  const outOfStock = product.stock <= 0;
  const lowStock = !outOfStock && product.stock <= 3;
  const liked = isWishlisted(product.id);

  const hasDiscount =
    product.compare_at_price && product.compare_at_price > product.price;
  const discountPercent = hasDiscount
    ? Math.round(
        ((product.compare_at_price - product.price) /
          product.compare_at_price) *
          100
      )
    : 0;

  function handleQuickAction(e) {
    e.preventDefault();
    e.stopPropagation();

    if (outOfStock) return;

    if (hasVariants) {
      setQuickViewOpen(true);
      return;
    }

    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: Number(product.price),
      image: primaryImage,
      selectedSize: null,
      selectedColor: null,
      quantity: 1,
      maxStock: product.stock,
    });
    toast.success(`${product.name} added to cart`);
  }

  function handleToggleWishlist(e) {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleWishlist(product);
    toast.success(
      added ? `Saved "${product.name}" to wishlist` : "Removed from wishlist"
    );
  }

  async function handleShare(e) {
    e.preventDefault();
    e.stopPropagation();
    const url = `${window.location.origin}/product/${product.slug}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: product.name,
          text: `Check out ${product.name} (${formatNaira(Number(product.price))}) on Holla Collections`,
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success("Product link copied to share!");
      }
    } catch {
      // User dismissed share sheet
    }
  }

  return (
    <>
      <div className="group bg-white dark:bg-[#0F1C34] rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden hover:shadow-xl hover:shadow-blue-950/10 dark:hover:shadow-black/40 hover:border-blue-300 dark:hover:border-sky-500/40 transition-all duration-300 flex flex-col">
        {/* Image Container */}
        <div className="relative aspect-[4/5] bg-slate-100 dark:bg-slate-800/80 overflow-hidden">
          <Link href={`/product/${product.slug}`} className="block h-full w-full">
            {primaryImage ? (
              <>
                <Image
                  src={primaryImage}
                  alt={product.name}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className={`object-cover transition-all duration-500 ${
                    secondaryImage
                      ? "group-hover:opacity-0 group-hover:scale-105"
                      : "group-hover:scale-105"
                  }`}
                />
                {secondaryImage && (
                  <Image
                    src={secondaryImage}
                    alt={product.name}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    className="object-cover opacity-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
                  />
                )}
              </>
            ) : (
              <div className="h-full w-full flex flex-col items-center justify-center text-slate-300 dark:text-slate-600 bg-gradient-to-br from-slate-50 to-blue-50/40 dark:from-slate-800 dark:to-slate-900">
                <ShoppingBag className="h-10 w-10 mb-2" />
                <span className="text-xs font-medium text-slate-500 dark:text-slate-300">
                  No image yet
                </span>
              </div>
            )}
          </Link>

          {/* Top-Left Badges */}
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5 pointer-events-none">
            {hasDiscount && (
              <span className="px-2.5 py-0.5 rounded-full bg-rose-600 text-white text-[11px] font-bold shadow-xs">
                -{discountPercent}% OFF
              </span>
            )}
            {product.is_featured && !outOfStock && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#0B3B8C]/90 text-white text-[11px] font-semibold backdrop-blur-xs">
                <Sparkles className="h-3 w-3 text-amber-300" />
                Featured
              </span>
            )}
            {lowStock && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/95 text-white text-[10px] font-bold shadow-xs">
                <Flame className="h-3 w-3" />
                Only {product.stock} left
              </span>
            )}
            {outOfStock && (
              <span className="px-2.5 py-0.5 rounded-full bg-slate-900/90 text-white text-[11px] font-semibold">
                Out of Stock
              </span>
            )}
          </div>

          {/* Top-Right Action Stack: Wishlist, Quick View, Share */}
          <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={handleToggleWishlist}
              aria-label={liked ? "Remove from wishlist" : "Save to wishlist"}
              title={liked ? "Saved to Wishlist" : "Save to Wishlist"}
              className={`h-8 w-8 sm:h-9 sm:w-9 rounded-full flex items-center justify-center backdrop-blur-md shadow-sm transition-all cursor-pointer ${
                liked
                  ? "bg-rose-600 text-white scale-105"
                  : "bg-white/90 dark:bg-[#060D1B]/80 text-slate-700 dark:text-white hover:bg-rose-50 dark:hover:bg-rose-500/20 hover:text-rose-600"
              }`}
            >
              <Heart className={`h-4 w-4 ${liked ? "fill-current" : ""}`} />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setQuickViewOpen(true);
              }}
              aria-label="Quick view product"
              title="Quick View"
              className="h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-white/90 dark:bg-[#060D1B]/80 text-slate-700 dark:text-white hover:bg-[#0B3B8C] hover:text-white flex items-center justify-center backdrop-blur-md shadow-sm sm:opacity-0 sm:group-hover:opacity-100 transition-all cursor-pointer"
            >
              <Eye className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleShare}
              aria-label="Share product"
              title="Share Product"
              className="h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-white/90 dark:bg-[#060D1B]/80 text-slate-700 dark:text-white hover:bg-[#0B3B8C] hover:text-white flex items-center justify-center backdrop-blur-md shadow-sm sm:opacity-0 sm:group-hover:opacity-100 transition-all cursor-pointer"
            >
              <Share2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Product Info */}
        <div className="p-2.5 sm:p-4 flex flex-col flex-1">
          <div className="flex items-center justify-between gap-1.5 mb-1">
            {product.category ? (
              <Link
                href={`/shop?category=${product.category.slug}`}
                className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-[#1D63DC] dark:text-sky-300 hover:underline truncate"
              >
                {product.category.name}
              </Link>
            ) : (
              <span />
            )}
            {!outOfStock && !lowStock && (
              <span className="hidden sm:inline text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                In Stock
              </span>
            )}
          </div>

          <Link
            href={`/product/${product.slug}`}
            className="text-xs sm:text-base font-bold text-slate-900 dark:text-white group-hover:text-[#0B3B8C] dark:group-hover:text-sky-300 transition-colors line-clamp-2 leading-snug"
          >
            {product.name}
          </Link>

          {/* Visual Color Swatches + Size Chips Preview */}
          {(colors.length > 0 || sizes.length > 0) && (
            <div className="mt-2 space-y-1.5">
              {colors.length > 0 && (
                <div className="flex items-center gap-1 flex-wrap">
                  {colors.slice(0, 5).map((color) => (
                    <span
                      key={color}
                      title={color}
                      className="h-3 w-3 sm:h-3.5 sm:w-3.5 rounded-full border border-black/15 dark:border-white/25 shadow-2xs"
                      style={{ background: getColorSwatch(color) }}
                    />
                  ))}
                  {colors.length > 5 && (
                    <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-300">
                      +{colors.length - 5}
                    </span>
                  )}
                </div>
              )}

              {sizes.length > 0 && (
                <div className="flex items-center gap-1 flex-wrap">
                  {sizes.slice(0, 3).map((size) => (
                    <span
                      key={size}
                      className="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-[10px] font-semibold"
                    >
                      {size}
                    </span>
                  ))}
                  {sizes.length > 3 && (
                    <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-300">
                      +{sizes.length - 3}
                    </span>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Price + Action Button — cleanly stacked/wrapped on narrow phones */}
          <div className="mt-auto pt-2.5 sm:pt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-sm sm:text-lg font-bold text-[#0B3B8C] dark:text-sky-300 truncate">
                {formatNaira(Number(product.price))}
              </p>
              {hasDiscount && (
                <p className="text-[11px] sm:text-xs text-slate-400 line-through">
                  {formatNaira(Number(product.compare_at_price))}
                </p>
              )}
            </div>

            <button
              type="button"
              disabled={outOfStock}
              onClick={handleQuickAction}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-bold transition-all cursor-pointer shrink-0 ${
                outOfStock
                  ? "bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed"
                  : "bg-[#EFF6FF] dark:bg-[#1D63DC]/20 text-[#0B3B8C] dark:text-sky-200 hover:bg-[#0B3B8C] dark:hover:bg-[#1D63DC] hover:text-white"
              }`}
            >
              <ShoppingBag className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              <span>{hasVariants ? "Select" : "Add"}</span>
            </button>
          </div>
        </div>
      </div>

      {quickViewOpen && (
        <QuickViewModal
          product={product}
          onClose={() => setQuickViewOpen(false)}
        />
      )}
    </>
  );
}
