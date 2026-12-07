"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";

const STORAGE_KEY = "holla_collections_wishlist_v1";
const WISHLIST_EVENT = "holla-wishlist-updated";
const EMPTY_SNAPSHOT = "[]";

function subscribeToWishlist(callback) {
  if (typeof window === "undefined") return () => {};
  const handleStorage = (e) => {
    if (!e.key || e.key === STORAGE_KEY) callback();
  };
  window.addEventListener("storage", handleStorage);
  window.addEventListener(WISHLIST_EVENT, callback);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(WISHLIST_EVENT, callback);
  };
}

function getWishlistSnapshot() {
  if (typeof window === "undefined") return EMPTY_SNAPSHOT;
  try {
    return window.localStorage.getItem(STORAGE_KEY) || EMPTY_SNAPSHOT;
  } catch {
    return EMPTY_SNAPSHOT;
  }
}

function getServerWishlistSnapshot() {
  return EMPTY_SNAPSHOT;
}

function readWishlist() {
  try {
    const parsed = JSON.parse(getWishlistSnapshot());
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeWishlist(next) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(WISHLIST_EVENT));
  } catch {
    // Ignore quota errors
  }
}

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const raw = useSyncExternalStore(
    subscribeToWishlist,
    getWishlistSnapshot,
    getServerWishlistSnapshot
  );

  const items = useMemo(() => {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [raw]);

  const [isOpen, setIsOpen] = useState(false);

  const openWishlist = useCallback(() => setIsOpen(true), []);
  const closeWishlist = useCallback(() => setIsOpen(false), []);

  const isWishlisted = useCallback(
    (productId) => items.some((item) => item.id === productId),
    [items]
  );

  const toggleWishlist = useCallback((product) => {
    const prev = readWishlist();
    const exists = prev.some((i) => i.id === product.id);
    if (exists) {
      writeWishlist(prev.filter((i) => i.id !== product.id));
      return false;
    }

    const entry = {
      id: product.id,
      slug: product.slug,
      name: product.name,
      price: Number(product.price),
      compare_at_price: product.compare_at_price
        ? Number(product.compare_at_price)
        : null,
      stock: product.stock,
      image: product.images?.[0]?.url ?? product.image ?? null,
      hasVariants: Boolean(
        (product.sizes && product.sizes.length > 0) ||
          (product.colors && product.colors.length > 0)
      ),
      defaultSize: product.sizes?.[0] ?? null,
      defaultColor: product.colors?.[0] ?? null,
    };
    writeWishlist([entry, ...prev]);
    return true;
  }, []);

  const removeFromWishlist = useCallback((productId) => {
    const prev = readWishlist();
    writeWishlist(prev.filter((i) => i.id !== productId));
  }, []);

  const clearWishlist = useCallback(() => {
    writeWishlist([]);
  }, []);

  const value = useMemo(
    () => ({
      items,
      count: items.length,
      isOpen,
      openWishlist,
      closeWishlist,
      isWishlisted,
      toggleWishlist,
      removeFromWishlist,
      clearWishlist,
    }),
    [
      items,
      isOpen,
      openWishlist,
      closeWishlist,
      isWishlisted,
      toggleWishlist,
      removeFromWishlist,
      clearWishlist,
    ]
  );

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return ctx;
}
