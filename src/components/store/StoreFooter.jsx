import React from "react";
import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { normalizeWhatsAppNumber } from "@/lib/utils";

export function StoreFooter({ settings }) {
  const whatsappUrl = `https://wa.me/${normalizeWhatsAppNumber(
    settings.whatsapp_number
  )}`;
  const igHandle = (settings.instagram_handle || "").trim().replace(/^@/, "");
  const ttHandle = (settings.tiktok_handle || "").trim().replace(/^@/, "");
  const twHandle = (settings.twitter_handle || "").trim().replace(/^@/, "");
  const fbUrl = (settings.facebook_url || "").trim();

  return (
    <footer className="bg-gradient-to-br from-[#061E4A] via-[#0B3B8C] to-[#0E47A6] dark:from-[#040B18] dark:via-[#07193C] dark:to-[#0A265C] text-white mt-auto border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <BrandLogo variant="light" />
            <p className="text-sm text-white/95 leading-relaxed">
              {settings.footer_about ||
                "Your one-stop shop for everyday essentials and more. Quality products sourced directly from China to Nigeria at affordable prices."}
            </p>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 border border-white/25 text-xs font-semibold text-white">
              <ShieldCheck className="h-4 w-4 text-emerald-300" />
              <span>{settings.hero_card_title || "Shop Smart, Shop Holla"}</span>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-sky-200 mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm text-white/95">
              <li>
                <Link
                  href="/"
                  className="hover:text-sky-200 transition-colors"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/shop"
                  className="hover:text-sky-200 transition-colors"
                >
                  Shop All Products
                </Link>
              </li>
              <li>
                <Link
                  href="/categories"
                  className="hover:text-sky-200 transition-colors"
                >
                  Browse Categories
                </Link>
              </li>
              <li>
                <Link
                  href="/how-to-order"
                  className="hover:text-sky-200 transition-colors"
                >
                  How to Order &amp; Pay
                </Link>
              </li>
              <li>
                <Link
                  href="/support"
                  className="hover:text-sky-200 transition-colors"
                >
                  Support &amp; Complaints
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-sky-200 mb-4">
              Call / WhatsApp
            </h3>
            <ul className="space-y-3 text-sm text-white">
              <li>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 hover:text-emerald-200 transition-colors"
                >
                  <MessageCircle className="h-4 w-4 text-emerald-300 shrink-0" />
                  <span className="font-semibold">
                    {settings.whatsapp_number}
                  </span>
                </a>
              </li>
              {settings.secondary_phone && (
                <li>
                  <a
                    href={`tel:${settings.secondary_phone}`}
                    className="inline-flex items-center gap-2.5 hover:text-sky-200 transition-colors"
                  >
                    <Phone className="h-4 w-4 text-sky-200 shrink-0" />
                    <span>{settings.secondary_phone}</span>
                  </a>
                </li>
              )}
              {settings.contact_email && (
                <li>
                  <a
                    href={`mailto:${settings.contact_email}`}
                    className="inline-flex items-center gap-2.5 hover:text-sky-200 transition-colors"
                  >
                    <Mail className="h-4 w-4 text-sky-200 shrink-0" />
                    <span className="truncate">{settings.contact_email}</span>
                  </a>
                </li>
              )}
              {settings.store_address && (
                <li className="flex items-start gap-2.5 text-white/95">
                  <MapPin className="h-4 w-4 text-sky-200 shrink-0 mt-0.5" />
                  <span className="text-xs leading-relaxed">
                    {settings.store_address}
                  </span>
                </li>
              )}
              <li className="text-xs text-white/90 pt-1 leading-relaxed">
                Primary Payment Mode: Bank Transfer confirmed directly on
                WhatsApp.
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-sky-200 mb-4">
              Follow Us
            </h3>
            <div className="space-y-3 text-sm">
              {igHandle && (
                <a
                  href={`https://instagram.com/${igHandle}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 text-white hover:text-sky-200 transition-colors"
                >
                  <span className="h-8 w-8 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                      aria-hidden="true"
                    >
                      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                    </svg>
                  </span>
                  <span>@{igHandle}</span>
                </a>
              )}
              {ttHandle && (
                <a
                  href={`https://tiktok.com/@${ttHandle}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 text-white hover:text-sky-200 transition-colors"
                >
                  <span className="h-8 w-8 rounded-lg bg-white/15 flex items-center justify-center font-bold text-xs shrink-0">
                    TT
                  </span>
                  <span>@{ttHandle}</span>
                </a>
              )}
              {fbUrl && (
                <a
                  href={fbUrl.startsWith("http") ? fbUrl : `https://facebook.com/${fbUrl.replace(/^@/, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 text-white hover:text-sky-200 transition-colors"
                >
                  <span className="h-8 w-8 rounded-lg bg-white/15 flex items-center justify-center font-bold text-xs shrink-0">
                    FB
                  </span>
                  <span>Facebook</span>
                </a>
              )}
              {twHandle && (
                <a
                  href={`https://x.com/${twHandle}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 text-white hover:text-sky-200 transition-colors"
                >
                  <span className="h-8 w-8 rounded-lg bg-white/15 flex items-center justify-center font-bold text-xs shrink-0">
                    X
                  </span>
                  <span>@{twHandle}</span>
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/20 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/90">
          <p>
            © {new Date().getFullYear()} {settings.store_name}.{" "}
            {settings.tagline || "Quality • Style • Affordability."}
          </p>
          <Link
            href="/admin"
            className="text-white/95 hover:text-white font-semibold transition-colors"
          >
            Admin Portal
          </Link>
        </div>
      </div>
    </footer>
  );
}
