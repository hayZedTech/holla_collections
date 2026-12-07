"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Check,
  Eye,
  Flame,
  Heart,
  Maximize2,
  Share2,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { formatNaira, getColorSwatch } from "@/lib/utils";
import { QuickViewModal } from "@/components/store/QuickViewModal";
import { ImageLightbox } from "@/components/store/ImageLightbox";

export function ProductCard({ product }) {
  const { items: cartItems, addItem, openCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const images = product.images || [];
  const primaryImage = images[0]?.url ?? null;
  const secondaryImage = images[1]?.url ?? null;
  const sizes = product.sizes || [];
  const colors = product.colors || [];
  const hasVariants = sizes.length > 0 || colors.length > 0;
  const outOfStock = product.stock <= 0;
  const lowStock = !outOfStock && product.stock <= 3;
  const liked = isWishlisted(product.id);

  // Count how many units of this product are already in the cart
  const inCartQty = cartItems
    .filter((i) => i.productId === product.id)
    .reduce((sum, i) => sum + i.quantity, 0);
  const isInCart = inCartQty > 0;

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

    // Already in cart: open the cart drawer instead of adding duplicates
    if (isInCart) {
      openCart();
      return;
    }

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
        {/* Complete Uncropped Image Container (object-contain so heads/edges are NEVER cut off) */}
        <div className="relative aspect-[4/5] bg-slate-50 dark:bg-[#0A1324] overflow-hidden border-b border-slate-100 dark:border-slate-800/80">
          <Link href={`/product/${product.slug}`} className="block h-full w-full">
            {primaryImage ? (
              <>
                <Image
                  src={primaryImage}
                  alt={product.name}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className={`object-contain p-2 transition-all duration-500 ${
                    secondaryImage
                      ? "group-hover:opacity-0 group-hover:scale-[1.03]"
                      : "group-hover:scale-[1.03]"
                  }`}
                />
                {secondaryImage && (
                  <Image
                    src={secondaryImage}
                    alt={product.name}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    className="object-contain p-2 opacity-0 group-hover:opacity-100 group-hover:scale-[1.03] transition-all duration-500"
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
          <div className="absolute top-2 left-2 flex flex-col gap-1 pointer-events-none">
            {hasDiscount && (
              <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] sm:text-[11px] font-bold shadow-xs">
                -{discountPercent}% OFF
              </span>
            )}
            {product.is_featured && !outOfStock && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#0B3B8C]/90 text-white text-[10px] sm:text-[11px] font-semibold backdrop-blur-xs">
                <Sparkles className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-amber-300" />
                Featured
              </span>
            )}
            {lowStock && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/95 text-white text-[10px] font-bold shadow-xs">
                <Flame className="h-2.5 w-2.5" />
                Only {product.stock} left
              </span>
            )}
            {outOfStock && (
              <span className="px-2 py-0.5 rounded-full bg-slate-900/90 text-white text-[10px] sm:text-[11px] font-semibold">
                Out of Stock
              </span>
            )}
          </div>

          {/* Top-Right Action Stack: Wishlist, Full Image Preview, Quick View, Share */}
          <div className="absolute top-2 right-2 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={handleToggleWishlist}
              aria-label={liked ? "Remove from wishlist" : "Save to wishlist"}
              title={liked ? "Saved to Wishlist" : "Save to Wishlist"}
              className={`h-8 w-8 rounded-full flex items-center justify-center backdrop-blur-md shadow-sm transition-all cursor-pointer ${
                liked
                  ? "bg-rose-600 text-white scale-105"
                  : "bg-white/92 dark:bg-[#060D1B]/85 text-slate-700 dark:text-white hover:bg-rose-50 dark:hover:bg-rose-500/20 hover:text-rose-600"
              }`}
            >
              <Heart className={`h-4 w-4 ${liked ? "fill-current" : ""}`} />
            </button>

            {primaryImage && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setLightboxOpen(true);
                }}
                aria-label="Preview full image"
                title="Preview Full Image"
                className="h-8 w-8 rounded-full bg-white/92 dark:bg-[#060D1B]/85 text-slate-700 dark:text-white hover:bg-[#0B3B8C] hover:text-white flex items-center justify-center backdrop-blur-md shadow-sm transition-all cursor-pointer"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setQuickViewOpen(true);
              }}
              aria-label="Quick view product"
              title="Quick View"
              className="h-8 w-8 rounded-full bg-white/92 dark:bg-[#060D1B]/85 text-slate-700 dark:text-white hover:bg-[#0B3B8C] hover:text-white flex items-center justify-center backdrop-blur-md shadow-sm sm:opacity-0 sm:group-hover:opacity-100 transition-all cursor-pointer"
            >
              <Eye className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleShare}
              aria-label="Share product"
              title="Share Product"
              className="h-8 w-8 rounded-full bg-white/92 dark:bg-[#060D1B]/85 text-slate-700 dark:text-white hover:bg-[#0B3B8C] hover:text-white flex items-center justify-center backdrop-blur-md shadow-sm sm:opacity-0 sm:group-hover:opacity-100 transition-all cursor-pointer"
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

          {/* Price + Distinct Already-in-Cart Action Button */}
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
                  : isInCart
                    ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs"
                    : "bg-[#EFF6FF] dark:bg-[#1D63DC]/20 text-[#0B3B8C] dark:text-sky-200 hover:bg-[#0B3B8C] dark:hover:bg-[#1D63DC] hover:text-white"
              }`}
            >
              {isInCart ? (
                <>
                  <Check className="h-3 w-3 sm:h-3.5 sm:w-3.5 stroke-[2.5]" />
                  <span>In Cart ({inCartQty})</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  <span>{hasVariants ? "Select" : "Add"}</span>
                </>
              )}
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

      {lightboxOpen && (
        <ImageLightbox
          images={images}
          initialIndex={0}
          title={product.name}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </>
  );
}
