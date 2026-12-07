"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Check,
  ChevronRight,
  Heart,
  Maximize2,
  MessageCircle,
  Minus,
  Plus,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import {
  buildProductInquiryWhatsAppUrl,
  formatNaira,
  getColorSwatch,
} from "@/lib/utils";
import { ImageLightbox } from "@/components/store/ImageLightbox";

export function ProductDetailClient({ product, settings }) {
  const { items: cartItems, addItem, updateQuantity, openCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const images = product.images || [];
  const sizes = product.sizes || [];
  const colors = product.colors || [];

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState(
    sizes.length > 0 ? sizes[0] : null
  );
  const [selectedColor, setSelectedColor] = useState(
    colors.length > 0 ? colors[0] : null
  );
  const [quantity, setQuantity] = useState(1);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const outOfStock = product.stock <= 0;
  const liked = isWishlisted(product.id);
  const activeImage = images[activeImageIdx]?.url ?? null;
  const hasDiscount =
    product.compare_at_price && product.compare_at_price > product.price;

  const variantKey = `${product.id}::${selectedSize ?? ""}::${selectedColor ?? ""}`;
  const inCartQty =
    cartItems.find((i) => i.key === variantKey)?.quantity || 0;
  const isInCart = inCartQty > 0;

  function handleAddToCart() {
    if (outOfStock) return;
    if (isInCart) {
      openCart();
      return;
    }
    if (sizes.length > 0 && !selectedSize) {
      toast.error("Please select a size.");
      return;
    }
    if (colors.length > 0 && !selectedColor) {
      toast.error("Please select a color.");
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
  }

  async function handleShare() {
    const url = window.location.href;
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

  const inquiryUrl = buildProductInquiryWhatsAppUrl(
    product.name,
    Number(product.price),
    settings.whatsapp_number,
    selectedSize,
    selectedColor
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <nav className="flex items-center gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 mb-8 flex-wrap">
        <Link href="/" className="hover:text-[#0B3B8C] dark:hover:text-sky-300">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link
          href="/shop"
          className="hover:text-[#0B3B8C] dark:hover:text-sky-300"
        >
          Shop
        </Link>
        {product.category && (
          <>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link
              href={`/shop?category=${product.category.slug}`}
              className="hover:text-[#0B3B8C] dark:hover:text-sky-300"
            >
              {product.category.name}
            </Link>
          </>
        )}
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-slate-900 dark:text-white truncate max-w-xs">
          {product.name}
        </span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        <div className="lg:col-span-6 space-y-4">
          <div
            onClick={() => activeImage && setLightboxOpen(true)}
            className={`relative aspect-square rounded-3xl overflow-hidden bg-slate-50 dark:bg-[#0F1C34] border border-slate-200/80 dark:border-slate-800 ${
              activeImage ? "cursor-zoom-in group" : ""
            }`}
          >
            {activeImage ? (
              <>
                <Image
                  src={activeImage}
                  alt={product.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-contain p-3"
                />
                <span className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900/75 hover:bg-slate-900 text-white text-xs font-semibold backdrop-blur-xs shadow-sm">
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span>Tap to Preview</span>
                </span>
              </>
            ) : (
              <div className="h-full w-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-500">
                <ShoppingBag className="h-16 w-16 mb-2" />
                <span className="text-sm">No product image available</span>
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
              {images.map((img, idx) => (
                <button
                  key={img.public_id || img.url}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`relative aspect-square rounded-2xl overflow-hidden border-2 bg-slate-50 dark:bg-[#0F1C34] transition-all cursor-pointer ${
                    idx === activeImageIdx
                      ? "border-[#0B3B8C] dark:border-sky-400 ring-2 ring-[#0B3B8C]/20 dark:ring-sky-400/20"
                      : "border-slate-200 dark:border-slate-700 hover:border-blue-300"
                  }`}
                >
                  <Image
                    src={img.url}
                    alt={`${product.name} thumbnail ${idx + 1}`}
                    fill
                    sizes="120px"
                    className="object-contain p-1"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 flex flex-col">
          <div className="flex items-center justify-between gap-3 mb-3">
            {product.category ? (
              <Link
                href={`/shop?category=${product.category.slug}`}
                className="inline-flex items-center px-3 py-1 rounded-full bg-[#EFF6FF] dark:bg-[#1D63DC]/20 text-[#0B3B8C] dark:text-sky-300 text-xs font-bold uppercase tracking-wider"
              >
                {product.category.name}
              </Link>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const added = toggleWishlist(product);
                  toast.success(
                    added
                      ? `Saved "${product.name}" to wishlist`
                      : "Removed from wishlist"
                  );
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
                  liked
                    ? "bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-200 dark:border-rose-500/30"
                    : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-200 hover:text-rose-500"
                }`}
              >
                <Heart className={`h-3.5 w-3.5 ${liked ? "fill-current" : ""}`} />
                <span>{liked ? "Saved" : "Wishlist"}</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-200 hover:text-[#0B3B8C] dark:hover:text-sky-300 text-xs font-semibold cursor-pointer"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span>Share</span>
              </button>
            </div>
          </div>

          <h1 className="text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white leading-tight">
            {product.name}
          </h1>

          <div className="mt-4 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-bold text-[#0B3B8C] dark:text-sky-300">
              {formatNaira(Number(product.price))}
            </span>
            {hasDiscount && (
              <span className="text-lg text-slate-400 line-through">
                {formatNaira(Number(product.compare_at_price))}
              </span>
            )}
            <span
              className={`ml-auto px-3 py-1 rounded-full text-xs font-semibold ${
                outOfStock
                  ? "bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30"
                  : product.stock <= 3
                    ? "bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30"
                    : "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30"
              }`}
            >
              {outOfStock
                ? "Out of Stock"
                : product.stock <= 3
                  ? `Only ${product.stock} left in stock!`
                  : `${product.stock} in stock`}
            </span>
          </div>

          {product.description && (
            <div className="mt-6 text-slate-700 dark:text-slate-100 text-sm sm:text-base leading-relaxed whitespace-pre-line">
              {product.description}
            </div>
          )}

          <div className="my-6 border-t border-slate-100 dark:border-slate-800" />

          {sizes.length > 0 && (
            <div className="mb-5">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  Select Size
                </span>
                {selectedSize && (
                  <span className="text-xs font-semibold text-[#1D63DC] dark:text-sky-300">
                    {selectedSize}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-12 px-4 py-2 rounded-xl text-sm font-semibold border transition-all cursor-pointer ${
                        active
                          ? "bg-[#0B3B8C] dark:bg-[#1D63DC] text-white border-[#0B3B8C] dark:border-[#1D63DC] shadow-xs"
                          : "bg-white dark:bg-[#0F1C34] text-slate-700 dark:text-slate-100 border-slate-200 dark:border-slate-700 hover:border-[#1D63DC]"
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {colors.length > 0 && (
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  Select Color
                </span>
                {selectedColor && (
                  <span className="text-xs font-semibold text-[#1D63DC] dark:text-sky-300">
                    {selectedColor}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {colors.map((color) => {
                  const active = selectedColor === color;
                  const swatch = getColorSwatch(color);
                  return (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border transition-all cursor-pointer ${
                        active
                          ? "bg-[#0B3B8C] dark:bg-[#1D63DC] text-white border-[#0B3B8C] dark:border-[#1D63DC] shadow-xs"
                          : "bg-white dark:bg-[#0F1C34] text-slate-700 dark:text-slate-100 border-slate-200 dark:border-slate-700 hover:border-[#1D63DC]"
                      }`}
                    >
                      <span
                        className="h-4 w-4 rounded-full border border-black/15 shrink-0"
                        style={{ background: swatch }}
                      />
                      <span>{color}</span>
                      {active && <Check className="h-3.5 w-3.5" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 mt-2">
            <div className="inline-flex items-center justify-between rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0F1C34] px-2 py-1.5 sm:w-36">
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
                className="p-2 text-slate-700 dark:text-slate-200 hover:text-[#0B3B8C] dark:hover:text-sky-300 disabled:opacity-40 cursor-pointer"
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="text-sm font-bold text-slate-900 dark:text-white">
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
                className="p-2 text-slate-700 dark:text-slate-200 hover:text-[#0B3B8C] dark:hover:text-sky-300 disabled:opacity-40 cursor-pointer"
                aria-label="Increase quantity"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={outOfStock}
              onClick={handleAddToCart}
              className={`flex-1 inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white font-bold text-sm sm:text-base shadow-md transition-all cursor-pointer disabled:cursor-not-allowed ${
                isInCart
                  ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-900/15"
                  : "bg-[#0B3B8C] dark:bg-[#1D63DC] hover:bg-[#07265E] dark:hover:bg-[#1552BE] shadow-blue-900/15"
              }`}
            >
              {isInCart ? (
                <>
                  <Check className="h-5 w-5 stroke-[2.5]" />
                  <span>View Cart ({inCartQty})</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="h-5 w-5" />
                  <span>{outOfStock ? "Out of Stock" : "Add to Cart"}</span>
                </>
              )}
            </button>
          </div>

          <a
            href={inquiryUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 hover:bg-emerald-100 dark:hover:bg-emerald-500/25 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-500/30 font-bold text-sm transition-colors"
          >
            <MessageCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-300" />
            <span>Ask About This Product on WhatsApp</span>
          </a>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3 pt-6 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-[#0F1C34] border border-transparent dark:border-slate-800">
              <Truck className="h-5 w-5 text-[#0B3B8C] dark:text-sky-300 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">
                  Fast &amp; Safe Delivery
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-200 mt-0.5">
                  Nationwide delivery across Nigeria
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-[#0F1C34] border border-transparent dark:border-slate-800">
              <ShieldCheck className="h-5 w-5 text-[#0B3B8C] dark:text-sky-300 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">
                  Bank Transfer + WhatsApp
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-200 mt-0.5">
                  Instant human confirmation on WhatsApp
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {lightboxOpen && (
        <ImageLightbox
          images={images}
          initialIndex={activeImageIdx}
          title={product.name}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </div>
  );
}
