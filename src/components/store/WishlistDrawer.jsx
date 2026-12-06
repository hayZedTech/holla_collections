"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Heart, ShoppingBag, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { useWishlist } from "@/context/WishlistContext";
import { useCart } from "@/context/CartContext";
import { formatNaira } from "@/lib/utils";

export function WishlistDrawer() {
  const router = useRouter();
  const { items, count, isOpen, closeWishlist, removeFromWishlist } =
    useWishlist();
  const { addItem } = useCart();

  function handleMoveToCart(item) {
    if (item.stock <= 0) {
      toast.error("This item is currently out of stock.");
      return;
    }
    if (item.hasVariants) {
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
      selectedSize: null,
      selectedColor: null,
      quantity: 1,
      maxStock: item.stock,
    });
    closeWishlist();
    toast.success(`${item.name} added to cart`);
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
            <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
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

              <button
                type="button"
                onClick={closeWishlist}
                className="p-2 rounded-full text-slate-500 dark:text-slate-200 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="Close wishlist"
              >
                <X className="h-5 w-5" />
              </button>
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
                  {items.map((item) => (
                    <li key={item.id} className="py-4 flex gap-4">
                      <Link
                        href={`/product/${item.slug}`}
                        onClick={closeWishlist}
                        className="relative h-20 w-20 rounded-xl bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0 border border-slate-200/70 dark:border-slate-700"
                      >
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            sizes="80px"
                            className="object-cover"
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
                          onClick={() => handleMoveToCart(item)}
                          disabled={item.stock <= 0}
                          className="mt-2.5 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#EFF6FF] dark:bg-[#1D63DC]/20 hover:bg-[#0B3B8C] dark:hover:bg-[#1D63DC] text-[#0B3B8C] dark:text-sky-200 hover:text-white text-xs font-bold transition-colors disabled:opacity-40 cursor-pointer"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" />
                          <span>
                            {item.stock <= 0
                              ? "Out of Stock"
                              : item.hasVariants
                                ? "Pick Options"
                                : "Add to Cart"}
                          </span>
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
