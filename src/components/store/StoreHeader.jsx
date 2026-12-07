"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Heart, Menu, MessageCircle, Search, ShoppingBag, X } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { normalizeWhatsAppNumber } from "@/lib/utils";

export function StoreHeader({ settings }) {
  const pathname = usePathname();
  const router = useRouter();
  const { totalItems, cartBump, openCart } = useCart();
  const { count: wishlistCount, openWishlist } = useWishlist();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const whatsappUrl = `https://wa.me/${normalizeWhatsAppNumber(
    settings.whatsapp_number
  )}?text=${encodeURIComponent(
    `Hello ${settings.store_name || "Holla Collections"}! I have a question about shopping with you.`
  )}`;

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/shop", label: "Shop All" },
    { href: "/categories", label: "Categories" },
    { href: "/how-to-order", label: "How to Order" },
    { href: "/support", label: "Support" },
  ];

  function isLinkActive(href) {
    if (href === "/") return pathname === "/";
    if (href === "/shop") {
      return pathname === "/shop" || pathname.startsWith("/product/");
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    const q = searchTerm.trim();
    setSearchOpen(false);
    setMobileMenuOpen(false);
    router.push(q ? `/shop?search=${encodeURIComponent(q)}` : "/shop");
  }

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Top announcement bar */}
      <div className="bg-[#0B3B8C] dark:bg-[#071C47] text-white text-[11px] sm:text-[13px] py-1.5 sm:py-2 px-3 sm:px-4 border-b border-white/10">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <p className="truncate font-medium tracking-wide text-white">
            {settings.announcement_text ||
              "Direct from China to Nigeria • Quality Products • Affordable Prices • Global Trends"}
          </p>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 font-semibold text-white hover:text-emerald-200 transition-colors shrink-0"
          >
            <MessageCircle className="h-3.5 w-3.5 text-emerald-300" />
            <span>WhatsApp: {settings.whatsapp_number}</span>
          </a>
        </div>
      </div>

      {/* Main sticky navbar — carefully sized for 320px+ mobile screens */}
      <div className="bg-white/95 dark:bg-[#081226]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 shadow-xs transition-colors">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-15 sm:h-18 flex items-center justify-between gap-2">
          <Link href="/" className="shrink-0 focus:outline-none">
            <BrandLogo />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1.5">
            {navLinks.map((link) => {
              const active = isLinkActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                    active
                      ? "bg-[#0B3B8C] dark:bg-[#1D63DC] text-white shadow-sm shadow-blue-900/20"
                      : "text-slate-700 dark:text-slate-100 hover:text-[#0B3B8C] dark:hover:text-sky-300 hover:bg-[#EFF6FF] dark:hover:bg-slate-800/80"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Controls — compact on mobile so hamburger NEVER clips */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setSearchOpen((prev) => !prev);
                setMobileMenuOpen(false);
              }}
              className="h-9 w-9 sm:h-10 sm:w-10 rounded-full flex items-center justify-center text-slate-700 dark:text-slate-100 hover:text-[#0B3B8C] dark:hover:text-sky-300 hover:bg-[#EFF6FF] dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
              aria-label="Search products"
            >
              <Search className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
            </button>

            {/* Theme toggle visible on sm+ screens; also inside mobile menu */}
            <div className="hidden sm:block">
              <ThemeToggle />
            </div>

            <button
              type="button"
              onClick={openWishlist}
              className="relative h-9 w-9 sm:h-10 sm:w-10 rounded-full flex items-center justify-center text-slate-700 dark:text-slate-100 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors cursor-pointer shrink-0"
              aria-label="Open saved wishlist"
              title="Saved Wishlist"
            >
              <Heart className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
              {wishlistCount > 0 && (
                <span className="absolute top-0 right-0 inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold">
                  {wishlistCount}
                </span>
              )}
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden lg:inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-500/25 border border-emerald-200/80 dark:border-emerald-500/30 text-sm font-semibold transition-colors shrink-0"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Chat Us</span>
            </a>

            <motion.button
              key={`cart-btn-${cartBump}`}
              type="button"
              onClick={openCart}
              initial={cartBump > 0 ? { scale: 1.18 } : false}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 500, damping: 20 }}
              className="relative inline-flex items-center justify-center gap-1.5 h-9 px-2.5 sm:h-10 sm:px-4 rounded-full bg-[#0B3B8C] dark:bg-[#1D63DC] hover:bg-[#07265E] dark:hover:bg-[#1552BE] text-white text-xs sm:text-sm font-semibold shadow-sm shadow-blue-900/15 transition-colors cursor-pointer shrink-0"
              aria-label="Open shopping cart"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Cart</span>
              {totalItems > 0 && (
                <span className="inline-flex items-center justify-center min-w-4.5 h-4.5 px-1 rounded-full bg-white text-[#0B3B8C] text-[11px] font-bold">
                  {totalItems}
                </span>
              )}
            </motion.button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen((prev) => !prev);
                setSearchOpen(false);
              }}
              className="md:hidden h-9 w-9 rounded-full flex items-center justify-center text-slate-800 dark:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer shrink-0"
              aria-label="Toggle menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-slate-100 dark:border-slate-800 bg-slate-50/95 dark:bg-[#0B1528] px-3 sm:px-4 py-3">
            <form
              onSubmit={handleSearchSubmit}
              className="max-w-2xl mx-auto flex items-center gap-2"
            >
              <div className="relative flex-1 min-w-0">
                <Search className="h-4 w-4 text-slate-400 dark:text-slate-300 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search fashion, shoes, bags, gadgets..."
                  autoFocus
                  className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white dark:bg-[#0F1C34] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D63DC]/40 focus:border-[#1D63DC]"
                />
              </div>
              <button
                type="submit"
                className="px-4 sm:px-5 py-2.5 rounded-full bg-[#0B3B8C] dark:bg-[#1D63DC] hover:bg-[#07265E] text-white text-sm font-semibold transition-colors cursor-pointer shrink-0"
              >
                Search
              </button>
            </form>
          </div>
        )}

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-[#081226] px-4 py-4 space-y-2 shadow-xl">
            {navLinks.map((link) => {
              const active = isLinkActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`block px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                    active
                      ? "bg-[#0B3B8C] dark:bg-[#1D63DC] text-white"
                      : "text-slate-700 dark:text-slate-100 hover:bg-[#EFF6FF] dark:hover:bg-slate-800 hover:text-[#0B3B8C] dark:hover:text-sky-300"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            <div className="pt-2 mt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 px-2">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-200">
                Dark / Light Mode
              </span>
              <ThemeToggle />
            </div>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200/70 dark:border-emerald-500/30"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Chat on WhatsApp ({settings.whatsapp_number})</span>
            </a>
          </div>
        )}
      </div>
    </header>
  );
}
