"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";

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
    setIsOpen(true);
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
      openCart,
      closeCart,
      toggleCart,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
