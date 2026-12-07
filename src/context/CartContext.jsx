"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";

const STORAGE_KEY = "holla_collections_cart_v1";
const CART_EVENT = "holla-cart-updated";
const EMPTY_SNAPSHOT = "[]";

function subscribeToCart(callback) {
  if (typeof window === "undefined") return () => {};
  const handleStorage = (e) => {
    if (!e.key || e.key === STORAGE_KEY) callback();
  };
  window.addEventListener("storage", handleStorage);
  window.addEventListener(CART_EVENT, callback);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(CART_EVENT, callback);
  };
}

function getCartSnapshot() {
  if (typeof window === "undefined") return EMPTY_SNAPSHOT;
  try {
    return window.localStorage.getItem(STORAGE_KEY) || EMPTY_SNAPSHOT;
  } catch {
    return EMPTY_SNAPSHOT;
  }
}

function getServerCartSnapshot() {
  return EMPTY_SNAPSHOT;
}

function writeCartItems(nextItems) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextItems));
    window.dispatchEvent(new Event(CART_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

function readCartItems() {
  try {
    const parsed = JSON.parse(getCartSnapshot());
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const rawCart = useSyncExternalStore(
    subscribeToCart,
    getCartSnapshot,
    getServerCartSnapshot
  );

  const items = useMemo(() => {
    try {
      const parsed = JSON.parse(rawCart);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [rawCart]);

  const [isOpen, setIsOpen] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(null);
  const [cartBump, setCartBump] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);
  const toggleCart = useCallback(() => setIsOpen((prev) => !prev), []);

  const addItem = useCallback((incoming) => {
    const key = `${incoming.productId}::${incoming.selectedSize ?? ""}::${incoming.selectedColor ?? ""}`;
    const prev = readCartItems();
    const existing = prev.find((i) => i.key === key);

    let next;
    if (existing) {
      const nextQty = Math.min(
        incoming.maxStock > 0 ? incoming.maxStock : 99,
        existing.quantity + incoming.quantity
      );
      next = prev.map((i) => (i.key === key ? { ...i, quantity: nextQty } : i));
    } else {
      next = [...prev, { ...incoming, key }];
    }

    writeCartItems(next);
    setCartBump((n) => n + 1);

    // Show sleek centered checkmark alert that disappears quickly (do NOT open cart drawer)
    if (timerRef.current) clearTimeout(timerRef.current);
    setAddedFeedback({
      id: Date.now(),
      name: incoming.name,
      label: existing ? "Cart Updated" : "Added to Cart",
    });
    timerRef.current = setTimeout(() => {
      setAddedFeedback(null);
    }, 1150);
  }, []);

  const updateQuantity = useCallback((key, quantity) => {
    const prev = readCartItems();
    const next =
      quantity <= 0
        ? prev.filter((i) => i.key !== key)
        : prev.map((i) =>
            i.key === key
              ? {
                  ...i,
                  quantity: Math.min(
                    i.maxStock > 0 ? i.maxStock : 99,
                    quantity
                  ),
                }
              : i
          );
    writeCartItems(next);
  }, []);

  const removeItem = useCallback((key) => {
    const prev = readCartItems();
    writeCartItems(prev.filter((i) => i.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    writeCartItems([]);
  }, []);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      isOpen,
      totalItems,
      subtotal,
      cartBump,
      openCart,
      closeCart,
      toggleCart,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [
      items,
      isOpen,
      totalItems,
      subtotal,
      cartBump,
      openCart,
      closeCart,
      toggleCart,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    ]
  );

  return (
    <CartContext.Provider value={value}>
      {children}

      {/* Centered quick checkmark alert on Add to Cart */}
      <AnimatePresence>
        {addedFeedback && (
          <div className="fixed inset-0 z-[70] pointer-events-none flex items-center justify-center p-4">
            <motion.div
              key={addedFeedback.id}
              initial={{ opacity: 0, scale: 0.78 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 420, damping: 26 }}
              className="flex flex-col items-center text-center bg-slate-900/92 dark:bg-[#0F1C34]/95 text-white backdrop-blur-md border border-white/15 rounded-3xl px-7 py-5 shadow-2xl max-w-[260px]"
            >
              <div className="h-12 w-12 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/35 mb-2.5">
                <Check className="h-7 w-7 stroke-[3]" />
              </div>
              <p className="text-sm font-bold tracking-wide">
                {addedFeedback.label || "Added to Cart"}
              </p>
              {addedFeedback.name && (
                <p className="text-xs text-white/85 line-clamp-1 mt-0.5 max-w-[210px]">
                  {addedFeedback.name}
                </p>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
