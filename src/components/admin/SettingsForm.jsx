"use client";

import React, { useState } from "react";
import {
  Building2,
  Globe,
  LayoutTemplate,
  Loader2,
  MessageCircle,
  Save,
  Share2,
} from "lucide-react";
import { toast } from "sonner";

const TABS = [
  { id: "hero", label: "Homepage & Hero", icon: LayoutTemplate },
  { id: "bank", label: "Bank & Transfer", icon: Building2 },
  { id: "contact", label: "Phones & Follow Us", icon: Share2 },
];

export function SettingsForm({ initialSettings }) {
  const [form, setForm] = useState(initialSettings);
  const [activeTab, setActiveTab] = useState("hero");
  const [saving, setSaving] = useState(false);

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not save settings.");
        return;
      }
      setForm(data.settings);
      toast.success("Storefront & settings updated live!");
    } catch {
      toast.error("Network error while saving settings.");
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#0A1324] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D63DC]/35 focus:border-[#1D63DC]";

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Storefront &amp; Settings
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-200 mt-1">
            Customize your hero texts, announcement bar, bank transfer account,
            phone numbers, and Follow Us social links anytime.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-[#0B3B8C] dark:bg-[#1D63DC] hover:bg-[#07265E] disabled:opacity-60 text-white font-bold text-sm shadow-md shadow-blue-900/15 transition-all cursor-pointer shrink-0"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          <span>Save All Changes</span>
        </button>
      </div>

      {/* Section Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
                active
                  ? "bg-[#0B3B8C] dark:bg-[#1D63DC] text-white shadow-sm"
                  : "bg-white dark:bg-[#0F1C34] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
              }`}
            >
              <tab.icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: HOMEPAGE & HERO */}
      {activeTab === "hero" && (
        <div className="space-y-6">
          {/* Live Hero Preview */}
          <div className="rounded-3xl bg-gradient-to-br from-[#061E4A] via-[#0B3B8C] to-[#1D63DC] text-white p-6 sm:p-8 shadow-md space-y-3">
            <p className="text-[11px] uppercase tracking-widest text-sky-200 font-bold">
              Live Hero Preview
            </p>
            {form.hero_badge && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-semibold text-white">
                <Globe className="h-3.5 w-3.5 text-sky-200" />
                <span>{form.hero_badge}</span>
              </div>
            )}
            <h2 className="text-2xl sm:text-3xl font-bold text-white leading-tight">
              {form.hero_title || "Your Hero Headline"}
            </h2>
            <p className="text-sm text-white/95 max-w-2xl leading-relaxed">
              {form.hero_subtitle || "Your hero subtitle description."}
            </p>
            <div className="pt-1 flex items-center gap-3 text-xs">
              <span className="px-4 py-2 rounded-full bg-white text-[#0B3B8C] font-bold">
                {form.hero_cta_text || "Shop Now"}
              </span>
              <span className="text-white/90">
                Card: <strong>{form.hero_card_eyebrow}</strong> —{" "}
                {form.hero_card_title}
              </span>
            </div>
          </div>

          <div className="bg-white dark:bg-[#0F1C34] rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                Top Announcement Bar Text
              </label>
              <input
                type="text"
                value={form.announcement_text || ""}
                onChange={(e) =>
                  updateField("announcement_text", e.target.value)
                }
                placeholder="Direct from China to Nigeria • Quality Products • Affordable Prices"
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  Hero Top Badge
                </label>
                <input
                  type="text"
                  value={form.hero_badge || ""}
                  onChange={(e) => updateField("hero_badge", e.target.value)}
                  placeholder="Direct from China to Nigeria • We Source. You Enjoy."
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  Primary Button Text
                </label>
                <input
                  type="text"
                  value={form.hero_cta_text || ""}
                  onChange={(e) => updateField("hero_cta_text", e.target.value)}
                  placeholder="Shop Now"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                Hero Main Headline
              </label>
              <input
                type="text"
                value={form.hero_title || ""}
                onChange={(e) => updateField("hero_title", e.target.value)}
                placeholder="Your One-Stop Shop for Everyday Essentials & More."
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                Hero Subtitle / Description
              </label>
              <textarea
                rows={3}
                value={form.hero_subtitle || ""}
                onChange={(e) => updateField("hero_subtitle", e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  Hero Feature Card Eyebrow
                </label>
                <input
                  type="text"
                  value={form.hero_card_eyebrow || ""}
                  onChange={(e) =>
                    updateField("hero_card_eyebrow", e.target.value)
                  }
                  placeholder="China Importation"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  Hero Feature Card Title
                </label>
                <input
                  type="text"
                  value={form.hero_card_title || ""}
                  onChange={(e) =>
                    updateField("hero_card_title", e.target.value)
                  }
                  placeholder="Shop Smart, Shop Holla"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                Footer About Description
              </label>
              <textarea
                rows={2}
                value={form.footer_about || ""}
                onChange={(e) => updateField("footer_about", e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: BANK & TRANSFER DETAILS */}
      {activeTab === "bank" && (
        <div className="bg-white dark:bg-[#0F1C34] rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="h-9 w-9 rounded-xl bg-[#EFF6FF] dark:bg-[#1D63DC]/20 text-[#0B3B8C] dark:text-sky-300 flex items-center justify-center">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Bank Transfer Account Details
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-200">
                Shown to customers on the Order Confirmation page with one-click
                copy.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                Bank Name
              </label>
              <input
                type="text"
                value={form.bank_name || ""}
                onChange={(e) => updateField("bank_name", e.target.value)}
                placeholder="e.g. GTBank, OPay, Access Bank, Moniepoint"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                Account Name
              </label>
              <input
                type="text"
                value={form.account_name || ""}
                onChange={(e) => updateField("account_name", e.target.value)}
                placeholder="e.g. Holla Collections"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                Account Number
              </label>
              <input
                type="text"
                value={form.account_number || ""}
                onChange={(e) => updateField("account_number", e.target.value)}
                placeholder="e.g. 0123456789"
                className={inputClass}
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PHONES, CONTACT & FOLLOW US SOCIALS */}
      {activeTab === "contact" && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-[#0F1C34] rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100 dark:border-slate-800">
              <div className="h-9 w-9 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 flex items-center justify-center">
                <MessageCircle className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Store Identity &amp; Phone Numbers
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-200">
                  Primary WhatsApp receives all transfer confirmation messages.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  Store Name
                </label>
                <input
                  type="text"
                  required
                  value={form.store_name || ""}
                  onChange={(e) => updateField("store_name", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  Footer Tagline
                </label>
                <input
                  type="text"
                  value={form.tagline || ""}
                  onChange={(e) => updateField("tagline", e.target.value)}
                  placeholder="Quality Products | Affordable Prices | Global Trends"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  Primary WhatsApp Number *
                </label>
                <input
                  type="text"
                  required
                  value={form.whatsapp_number || ""}
                  onChange={(e) =>
                    updateField("whatsapp_number", e.target.value)
                  }
                  placeholder="07068932999"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  Secondary Phone Number (Optional)
                </label>
                <input
                  type="text"
                  value={form.secondary_phone || ""}
                  onChange={(e) =>
                    updateField("secondary_phone", e.target.value)
                  }
                  placeholder="08073472674"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  Contact Email (Optional)
                </label>
                <input
                  type="email"
                  value={form.contact_email || ""}
                  onChange={(e) => updateField("contact_email", e.target.value)}
                  placeholder="orders@hollacollections.com"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  Store Location / Address (Optional)
                </label>
                <input
                  type="text"
                  value={form.store_address || ""}
                  onChange={(e) => updateField("store_address", e.target.value)}
                  placeholder="e.g. Lagos, Nigeria (Nationwide Delivery)"
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#0F1C34] rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100 dark:border-slate-800">
              <div className="h-9 w-9 rounded-xl bg-[#EFF6FF] dark:bg-[#1D63DC]/20 text-[#0B3B8C] dark:text-sky-300 flex items-center justify-center">
                <Share2 className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Follow Us — Social Media Links
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-200">
                  Leave any social field empty to automatically hide it from the
                  footer.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  Instagram Handle
                </label>
                <input
                  type="text"
                  value={form.instagram_handle || ""}
                  onChange={(e) =>
                    updateField("instagram_handle", e.target.value)
                  }
                  placeholder="holla_collections"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  TikTok Handle
                </label>
                <input
                  type="text"
                  value={form.tiktok_handle || ""}
                  onChange={(e) => updateField("tiktok_handle", e.target.value)}
                  placeholder="holla_collections"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  Facebook Page Username or URL (Optional)
                </label>
                <input
                  type="text"
                  value={form.facebook_url || ""}
                  onChange={(e) => updateField("facebook_url", e.target.value)}
                  placeholder="e.g. hollacollections or https://facebook.com/..."
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  X / Twitter Handle (Optional)
                </label>
                <input
                  type="text"
                  value={form.twitter_handle || ""}
                  onChange={(e) =>
                    updateField("twitter_handle", e.target.value)
                  }
                  placeholder="e.g. holla_collections"
                  className={inputClass}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#0B3B8C] dark:bg-[#1D63DC] hover:bg-[#07265E] disabled:opacity-60 text-white font-bold text-sm shadow-md shadow-blue-900/15 transition-all cursor-pointer"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          <span>Save All Changes</span>
        </button>
      </div>
    </form>
  );
}
