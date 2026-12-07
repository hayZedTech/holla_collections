import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Globe,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
} from "lucide-react";
import { getCategories, getProducts, getStoreSettings } from "@/lib/data";
import { normalizeWhatsAppNumber } from "@/lib/utils";
import { ProductCard } from "@/components/store/ProductCard";
import { HomeCategoryDropdown } from "@/components/store/HomeCategoryDropdown";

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

  const heroBgUrl =
    settings.hero_media?.background?.url || "/images/hero-bg.jpg";
  const heroHighlights =
    settings.hero_media?.highlights?.length === 3
      ? settings.hero_media.highlights
      : [
          {
            title: "Fashion, Bags & Sneakers",
            tag: "Trending Styles",
            url: "/images/highlight-fashion.jpg",
            href: "/shop?category=womens-fashion",
          },
          {
            title: "Beauty & Jewellery",
            tag: "Luxury Picks",
            url: "/images/highlight-beauty.jpg",
            href: "/shop?category=beauty-and-personal-care",
          },
          {
            title: "Gadgets & Appliances",
            tag: "Smart Living",
            url: "/images/highlight-gadgets.jpg",
            href: "/shop?category=gadgets-and-electronics",
          },
        ];

  return (
    <div className="bg-white dark:bg-[#060D1B]">
      {/* HERO SECTION WITH FULL-BLEED E-COMMERCE BACKGROUND + HIGHLIGHT IMAGES */}
      <section className="relative overflow-hidden bg-[#061E4A] text-white">
        {/* Background photography (editable from Admin -> Storefront & Settings) */}
        <Image
          src={heroBgUrl}
          alt="Holla Collections lifestyle e-commerce backdrop"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center scale-[1.01]"
        />

        {/* Directional readability gradient overlay */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#041538]/95 via-[#07265E]/85 to-[#0B3B8C]/60 dark:from-[#030A18]/96 dark:via-[#06183D]/88 dark:to-[#09245B]/65"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#041538]/75 via-transparent to-transparent"
          aria-hidden="true"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Copy Column */}
            <div className="lg:col-span-7 space-y-5 sm:space-y-6">
              {settings.hero_badge && (
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 border border-white/25 backdrop-blur-md text-[11px] sm:text-sm font-semibold text-white max-w-full">
                  <Globe className="h-4 w-4 text-sky-200 shrink-0" />
                  <span className="truncate">{settings.hero_badge}</span>
                </div>
              )}

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08] text-white drop-shadow-xs">
                {settings.hero_title}
              </h1>

              <p className="text-sm sm:text-lg text-white/95 max-w-2xl leading-relaxed">
                {settings.hero_subtitle}
              </p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
                <Link
                  href="/shop"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-white text-[#0B3B8C] hover:bg-sky-50 font-bold text-sm sm:text-base shadow-lg shadow-blue-950/30 transition-all"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>{settings.hero_cta_text || "Shop Now"}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-sm sm:text-base shadow-lg shadow-emerald-950/30 transition-all"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs sm:text-sm text-white font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                  Direct China Importation
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                  Bank Transfer + WhatsApp
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                  Fast Nationwide Delivery
                </span>
              </div>
            </div>

            {/* Right Visual Highlight Cards Collage */}
            <div className="lg:col-span-5 space-y-3.5">
              {/* Top Brand Eyebrow Pill */}
              <div className="flex items-center justify-between px-4 py-2.5 rounded-2xl bg-white/12 backdrop-blur-md border border-white/20">
                <div className="flex items-center gap-2 min-w-0">
                  <Sparkles className="h-4 w-4 text-amber-300 shrink-0" />
                  <span className="text-xs font-bold text-white truncate">
                    {settings.hero_card_eyebrow || "China Importation"} •{" "}
                    {settings.hero_card_title || "Shop Smart, Shop Holla"}
                  </span>
                </div>
                <span className="text-[11px] font-bold text-sky-200 shrink-0 ml-2">
                  {settings.whatsapp_number}
                </span>
              </div>

              {/* 3 Editorial Highlight Images */}
              <div className="grid grid-cols-2 gap-3">
                {/* Main wide highlight card */}
                <Link
                  href={heroHighlights[0].href}
                  className="group col-span-2 relative h-44 sm:h-48 rounded-2xl overflow-hidden border border-white/25 shadow-xl"
                >
                  <Image
                    src={heroHighlights[0].url}
                    alt={heroHighlights[0].title}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 480px"
                    className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#041538]/90 via-[#041538]/25 to-transparent" />
                  <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-2">
                    <div>
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-sm text-[10px] font-bold uppercase tracking-wider text-sky-200 mb-1">
                        {heroHighlights[0].tag}
                      </span>
                      <h2 className="text-base sm:text-lg font-bold text-white leading-tight">
                        {heroHighlights[0].title}
                      </h2>
                    </div>
                    <span className="h-8 w-8 rounded-full bg-white/20 group-hover:bg-white text-white group-hover:text-[#0B3B8C] flex items-center justify-center transition-colors shrink-0">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>

                {/* Two square highlight cards */}
                {heroHighlights.slice(1).map((item, idx) => (
                  <Link
                    key={`${item.title}-${idx}`}
                    href={item.href || "/shop"}
                    className="group relative h-36 sm:h-40 rounded-2xl overflow-hidden border border-white/25 shadow-xl"
                  >
                    <Image
                      src={item.url}
                      alt={item.title}
                      fill
                      sizes="(max-width: 1024px) 50vw, 240px"
                      className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#041538]/90 via-[#041538]/25 to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3">
                      <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-sky-200">
                        {item.tag}
                      </span>
                      <h3 className="text-xs sm:text-sm font-bold text-white leading-snug mt-0.5">
                        {item.title}
                      </h3>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* COMPACT COLLAPSIBLE CATEGORY DROPDOWN BAR (Zero clutter — Products start right below!) */}
      <HomeCategoryDropdown categories={categories} />

      {/* FEATURED / LATEST PRODUCTS SECTION — Immediately visible when scrolling */}
      <section className="bg-slate-50/70 dark:bg-[#0B1528] border-b border-slate-200/70 dark:border-slate-800 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#1D63DC] dark:text-sky-300 mb-1.5">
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
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-6">
              {showcaseProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* HOW TO ORDER & TRUST STRIP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
        <div className="text-center max-w-2xl mx-auto mb-10">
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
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
              className="relative rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0F1C34] p-6 sm:p-7 hover:border-blue-300 dark:hover:border-sky-500/40 hover:shadow-lg hover:shadow-blue-950/5 dark:hover:shadow-black/40 transition-all"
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

        {/* Compact Trust Badges Row */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {
              icon: ShieldCheck,
              title: "Trusted & Reliable",
              desc: "Verified quality sourced directly from reliable suppliers.",
            },
            {
              icon: Truck,
              title: "Fast & Safe Delivery",
              desc: "Secure nationwide delivery straight to your doorstep.",
            },
            {
              icon: MessageCircle,
              title: "Human WhatsApp Support",
              desc: `Direct assistance anytime on ${settings.whatsapp_number}.`,
            },
          ].map((pillar) => (
            <div
              key={pillar.title}
              className="flex items-start gap-3.5 p-4 rounded-2xl bg-slate-50 dark:bg-[#0F1C34] border border-slate-200/70 dark:border-slate-800"
            >
              <div className="h-10 w-10 rounded-xl bg-[#EFF6FF] dark:bg-[#1D63DC]/20 text-[#0B3B8C] dark:text-sky-300 flex items-center justify-center shrink-0">
                <pillar.icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {pillar.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-200 mt-0.5">
                  {pillar.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 text-center">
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
