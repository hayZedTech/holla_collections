import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Globe,
  Headphones,
  MessageCircle,
  Package,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
} from "lucide-react";
import { getCategories, getProducts, getStoreSettings } from "@/lib/data";
import { normalizeWhatsAppNumber } from "@/lib/utils";
import { ProductCard } from "@/components/store/ProductCard";
import { CategoryIcon } from "@/components/CategoryIcon";

export const revalidate = 60;

export default async function HomePage() {
  const [settings, categories, featuredProducts, latestProducts] =
    await Promise.all([
      getStoreSettings(),
      getCategories(),
      getProducts({ featuredOnly: true, limit: 8 }),
      getProducts({ limit: 8 }),
    ]);

  const showcaseProducts =
    featuredProducts.length > 0 ? featuredProducts : latestProducts;

  const whatsappUrl = `https://wa.me/${normalizeWhatsAppNumber(
    settings.whatsapp_number
  )}?text=${encodeURIComponent(
    `Hello ${settings.store_name || "Holla Collections"}! I'd love to browse or inquire about your products.`
  )}`;

  const homeCategories = categories.slice(0, 10);

  return (
    <div className="bg-white dark:bg-[#060D1B]">
      {/* HERO SECTION — Editable from Admin Settings */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#061E4A] via-[#0B3B8C] to-[#1D63DC] dark:from-[#040D21] dark:via-[#09245B] dark:to-[#1346A8] text-white">
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-sky-400/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-blue-300/15 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-22 lg:py-26">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-5 sm:space-y-6">
              {settings.hero_badge && (
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 border border-white/25 backdrop-blur-xs text-[11px] sm:text-sm font-semibold text-white max-w-full">
                  <Globe className="h-4 w-4 text-sky-200 shrink-0" />
                  <span className="truncate">{settings.hero_badge}</span>
                </div>
              )}

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] text-white">
                {settings.hero_title}
              </h1>

              <p className="text-sm sm:text-lg text-white/95 max-w-2xl leading-relaxed">
                {settings.hero_subtitle}
              </p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
                <Link
                  href="/shop"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-white text-[#0B3B8C] hover:bg-sky-50 font-bold text-sm sm:text-base shadow-lg shadow-blue-950/20 transition-all"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>{settings.hero_cta_text || "Shop Now"}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-sm sm:text-base shadow-lg shadow-emerald-950/20 transition-all"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs sm:text-sm text-white font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                  Wide range of products
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                  Easy Bank Transfer + WhatsApp
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                  Nationwide Delivery
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-3xl bg-white/12 backdrop-blur-md border border-white/25 p-6 sm:p-8 shadow-2xl space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-sky-200">
                      {settings.hero_card_eyebrow || "China Importation"}
                    </p>
                    <h2 className="text-xl sm:text-2xl font-bold text-white mt-1">
                      {settings.hero_card_title || "Shop Smart, Shop Holla"}
                    </h2>
                  </div>
                  <div className="h-12 w-12 rounded-2xl bg-white/15 flex items-center justify-center">
                    <Sparkles className="h-6 w-6 text-amber-300" />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {[
                    {
                      icon: ShieldCheck,
                      title: "Trusted & Reliable",
                      desc: "Verified quality from reliable suppliers",
                    },
                    {
                      icon: Truck,
                      title: "Fast & Safe Delivery",
                      desc: "Secure shipping straight to your doorstep",
                    },
                    {
                      icon: Building2,
                      title: "Seamless Transfer",
                      desc: "Pay via bank transfer & confirm on WhatsApp",
                    },
                    {
                      icon: Headphones,
                      title: "Excellent Care",
                      desc: "Friendly, responsive customer support",
                    },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="rounded-2xl bg-white/12 border border-white/15 p-4 space-y-1.5"
                    >
                      <item.icon className="h-5 w-5 text-sky-200" />
                      <h3 className="text-sm font-bold text-white">
                        {item.title}
                      </h3>
                      <p className="text-xs text-white/95 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-white/20 flex items-center justify-between text-xs text-white">
                  <span className="font-medium">Call / WhatsApp</span>
                  <span className="font-bold text-white">
                    {settings.whatsapp_number}
                    {settings.secondary_phone
                      ? ` | ${settings.secondary_phone}`
                      : ""}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIES SECTION — Clean icon-based cards (no images required) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#1D63DC] dark:text-sky-300 mb-2">
              Shop Our Wide Range of Products
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Browse by Category
            </h2>
          </div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0B3B8C] dark:text-sky-300 hover:text-[#1D63DC] dark:hover:text-sky-200 transition-colors"
          >
            <span>All Categories ({categories.length})</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {homeCategories.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0B1528] p-10 text-center">
            <Package className="h-10 w-10 text-slate-400 dark:text-slate-500 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Categories are being prepared
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-200 mt-1 max-w-md mx-auto">
              Once the store admin adds categories from the dashboard, they will
              appear here automatically.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {homeCategories.map((category) => (
              <Link
                key={category.id}
                href={`/shop?category=${category.slug}`}
                className="group relative rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0F1C34] overflow-hidden hover:border-[#1D63DC]/50 dark:hover:border-sky-400/50 hover:shadow-lg hover:shadow-blue-950/5 dark:hover:shadow-black/40 transition-all p-5 flex flex-col items-center text-center"
              >
                <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE] dark:from-[#1D63DC]/25 dark:to-[#0B3B8C]/40 text-[#0B3B8C] dark:text-sky-300 mb-3.5 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <CategoryIcon
                    slug={category.slug}
                    name={category.name}
                    className="h-7 w-7"
                  />
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-[#0B3B8C] dark:group-hover:text-sky-300 transition-colors">
                  {category.name}
                </h3>
                {category.description && (
                  <p className="text-xs text-slate-600 dark:text-slate-200 mt-1 line-clamp-2">
                    {category.description}
                  </p>
                )}
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* FEATURED / LATEST PRODUCTS SECTION */}
      <section className="bg-slate-50/70 dark:bg-[#0B1528] border-y border-slate-200/70 dark:border-slate-800 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#1D63DC] dark:text-sky-300 mb-2">
                {featuredProducts.length > 0
                  ? "Handpicked Favorites"
                  : "Fresh Arrivals"}
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                {featuredProducts.length > 0
                  ? "Featured Collection"
                  : "Latest Products"}
              </h2>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0B3B8C] dark:text-sky-300 hover:text-[#1D63DC] dark:hover:text-sky-200 transition-colors"
            >
              <span>Explore All Products</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {showcaseProducts.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1C34] p-12 text-center">
              <ShoppingBag className="h-12 w-12 text-slate-400 dark:text-slate-500 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                No products listed yet
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-200 mt-1 max-w-md mx-auto">
                Our catalog is live and connected. Products added in the{" "}
                {settings.store_name} Admin Dashboard will appear here right
                away.
              </p>
              <Link
                href="/admin"
                className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B3B8C] dark:bg-[#1D63DC] hover:bg-[#07265E] text-white text-sm font-semibold transition-colors"
              >
                Go to Admin Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {showcaseProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* HOW TO ORDER PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#1D63DC] dark:text-sky-300 mb-2">
            Simple &amp; Transparent Checkout
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            How to Order &amp; Confirm Payment
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-200 mt-2">
            Fast, direct bank transfer checkout with instant human confirmation
            on WhatsApp — no card hassles.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: "01",
              title: "Pick Your Items & Checkout",
              desc: "Browse our collection, select your preferred size or color if available, add to cart, and enter your delivery details.",
              icon: ShoppingBag,
            },
            {
              step: "02",
              title: "Make a Bank Transfer",
              desc: "Copy our verified bank account details shown on your order confirmation page and transfer the exact total.",
              icon: Building2,
            },
            {
              step: "03",
              title: "Confirm on WhatsApp",
              desc: "Tap the green Confirm Payment on WhatsApp button — your order summary is pre-filled. Attach your receipt and we dispatch!",
              icon: MessageCircle,
            },
          ].map((item) => (
            <div
              key={item.step}
              className="relative rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0F1C34] p-7 hover:border-blue-300 dark:hover:border-sky-500/40 hover:shadow-lg hover:shadow-blue-950/5 dark:hover:shadow-black/40 transition-all"
            >
              <div className="flex items-center justify-between mb-5">
                <div className="h-12 w-12 rounded-2xl bg-[#EFF6FF] dark:bg-[#1D63DC]/20 text-[#0B3B8C] dark:text-sky-300 flex items-center justify-center">
                  <item.icon className="h-6 w-6" />
                </div>
                <span className="text-3xl font-bold text-blue-100 dark:text-slate-700">
                  {item.step}
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                {item.title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-200 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/how-to-order"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#EFF6FF] dark:bg-[#1D63DC]/20 hover:bg-[#0B3B8C] dark:hover:bg-[#1D63DC] text-[#0B3B8C] dark:text-sky-200 hover:text-white text-sm font-bold transition-all"
          >
            <span>Read Full Ordering &amp; Delivery Guide</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
