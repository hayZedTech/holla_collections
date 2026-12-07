"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Heart, ShoppingBag, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { useWishlist } from "@/context/WishlistContext";
import { useCart } from "@/context/CartContext";
import { formatNaira } from "@/lib/utils";
import { confirmAction } from "@/lib/swal";

export function WishlistDrawer() {
  const router = useRouter();
  const {
    items,
    count,
    isOpen,
    closeWishlist,
    removeFromWishlist,
    clearWishlist,
  } = useWishlist();
  const { items: cartItems, addItem, openCart } = useCart();

  function getCartQty(productId) {
    return cartItems
      .filter((i) => i.productId === productId)
      .reduce((sum, i) => sum + i.quantity, 0);
  }

  function handleAddToCart(item) {
    const inCartQty = getCartQty(item.id);
    if (inCartQty > 0) {
      closeWishlist();
      openCart();
      return;
    }

    if (item.stock <= 0) {
      toast.error("This item is currently out of stock.");
      return;
    }

    // If item has variants saved before defaultSize/defaultColor existed, let user pick options
    if (item.hasVariants && !item.defaultSize && !item.defaultColor) {
      closeWishlist();
      router.push(`/product/${item.slug}`);
      return;
    }

    addItem({
      productId: item.id,
      slug: item.slug,
      name: item.name,
      price: item.price,
      image: item.image,
      selectedSize: item.defaultSize ?? null,
      selectedColor: item.defaultColor ?? null,
      quantity: 1,
      maxStock: item.stock,
    });
  }

  const addableItems = items.filter(
    (item) => item.stock > 0 && getCartQty(item.id) === 0
  );

  function handleAddAllToCart() {
    if (addableItems.length === 0) {
      closeWishlist();
      openCart();
      return;
    }

    let addedCount = 0;
    for (const item of addableItems) {
      if (item.hasVariants && !item.defaultSize && !item.defaultColor) {
        continue;
      }
      addItem({
        productId: item.id,
        slug: item.slug,
        name: item.name,
        price: item.price,
        image: item.image,
        selectedSize: item.defaultSize ?? null,
        selectedColor: item.defaultColor ?? null,
        quantity: 1,
        maxStock: item.stock,
      });
      addedCount += 1;
    }

    if (addedCount === 0) {
      toast.info("Select size/color options on each item to add to cart.");
    }
  }

  async function handleClearWishlist() {
    const confirmed = await confirmAction({
      title: "Clear your wishlist?",
      text: `This will remove all ${count} saved ${count === 1 ? "item" : "items"} from your wishlist.`,
      confirmText: "Yes, clear all",
      icon: "warning",
      isDanger: true,
    });
    if (!confirmed) return;
    clearWishlist();
    toast.success("Wishlist cleared");
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeWishlist}
            className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md bg-white dark:bg-[#0B1528] border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col"
          >
            <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                  <Heart className="h-5 w-5 fill-current" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    Saved Wishlist
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-200">
                    {count} {count === 1 ? "item" : "items"} saved
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {items.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearWishlist}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-semibold text-rose-600 dark:text-rose-300 bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/20 border border-rose-200/80 dark:border-rose-500/30 transition-colors cursor-pointer"
                    title="Clear all saved items"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Clear All</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={closeWishlist}
                  className="p-2 rounded-full text-slate-500 dark:text-slate-200 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  aria-label="Close wishlist"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="h-16 w-16 rounded-2xl bg-rose-50 dark:bg-rose-500/15 text-rose-500 flex items-center justify-center mb-4">
                    <Heart className="h-8 w-8" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Your wishlist is empty
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-200 mt-1 max-w-xs">
                    Tap the heart icon on any product you love to save it here
                    for later.
                  </p>
                  <Link
                    href="/shop"
                    onClick={closeWishlist}
                    className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B3B8C] dark:bg-[#1D63DC] hover:bg-[#07265E] text-white text-sm font-semibold transition-colors"
                  >
                    Explore Products
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                  {items.map((item) => {
                    const inCartQty = getCartQty(item.id);
                    const isInCart = inCartQty > 0;
                    const outOfStock = item.stock <= 0;

                    return (
                      <li key={item.id} className="py-4 flex gap-4">
                        <Link
                          href={`/product/${item.slug}`}
                          onClick={closeWishlist}
                          className="relative h-20 w-20 rounded-xl bg-slate-50 dark:bg-[#0F1C34] overflow-hidden shrink-0 border border-slate-200/70 dark:border-slate-700"
                        >
                          {item.image ? (
                            <Image
                              src={item.image}
                              alt={item.name}
                              fill
                              sizes="80px"
                              className="object-contain p-1"
                            />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center text-slate-400">
                              <ShoppingBag className="h-6 w-6" />
                            </div>
                          )}
                        </Link>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              href={`/product/${item.slug}`}
                              onClick={closeWishlist}
                              className="text-sm font-bold text-slate-900 dark:text-white hover:text-[#0B3B8C] dark:hover:text-sky-300 line-clamp-2"
                            >
                              {item.name}
                            </Link>
                            <button
                              type="button"
                              onClick={() => removeFromWishlist(item.id)}
                              className="p-1 text-slate-400 hover:text-rose-500 cursor-pointer"
                              aria-label="Remove from wishlist"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <p className="text-sm font-bold text-[#0B3B8C] dark:text-sky-300 mt-1">
                            {formatNaira(item.price)}
                          </p>

                          <button
                            type="button"
                            onClick={() => handleAddToCart(item)}
                            disabled={outOfStock && !isInCart}
                            className={`mt-2.5 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                              isInCart
                                ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs"
                                : "bg-[#0B3B8C] dark:bg-[#1D63DC] hover:bg-[#07265E] dark:hover:bg-[#1552BE] text-white shadow-xs"
                            }`}
                          >
                            {isInCart ? (
                              <>
                                <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                                <span>In Cart ({inCartQty})</span>
                              </>
                            ) : (
                              <>
                                <ShoppingBag className="h-3.5 w-3.5" />
                                <span>
                                  {outOfStock ? "Out of Stock" : "Add to Cart"}
                                </span>
                              </>
                            )}
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-slate-100 dark:border-slate-800 px-6 py-4 bg-slate-50/70 dark:bg-[#0F1C34]/70 space-y-2.5">
                <button
                  type="button"
                  onClick={handleAddAllToCart}
                  className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-sm font-bold text-white shadow-sm transition-colors cursor-pointer ${
                    addableItems.length > 0
                      ? "bg-[#0B3B8C] dark:bg-[#1D63DC] hover:bg-[#07265E] dark:hover:bg-[#1552BE]"
                      : "bg-emerald-600 hover:bg-emerald-700"
                  }`}
                >
                  {addableItems.length > 0 ? (
                    <>
                      <ShoppingBag className="h-4 w-4" />
                      <span>
                        Add All to Cart ({addableItems.length}{" "}
                        {addableItems.length === 1 ? "item" : "items"})
                      </span>
                    </>
                  ) : (
                    <>
                      <Check className="h-4 w-4 stroke-[2.5]" />
                      <span>All Items in Cart — View Cart</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
