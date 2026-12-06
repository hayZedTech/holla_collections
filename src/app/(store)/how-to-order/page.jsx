import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Globe,
  HelpCircle,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { getStoreSettings } from "@/lib/data";
import { normalizeWhatsAppNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "How to Order & Pay",
  description:
    "Step-by-step guide to ordering from Holla Collections using Bank Transfer with instant WhatsApp payment confirmation.",
};

export default async function HowToOrderPage() {
  const settings = await getStoreSettings();
  const whatsappUrl = `https://wa.me/${normalizeWhatsAppNumber(
    settings.whatsapp_number
  )}?text=${encodeURIComponent(
    "Hello Holla Collections! I have a question about placing an order."
  )}`;

  const steps = [
    {
      number: "01",
      icon: ShoppingBag,
      title: "Browse & Add Items to Your Cart",
      description:
        "Explore our catalog by category or search for what you need. If a product has optional sizes or colors, pick your preferred option and tap Add to Cart.",
    },
    {
      number: "02",
      icon: CheckCircle2,
      title: "Enter Your Delivery Details",
      description:
        "Head to Checkout, fill in your full name, active WhatsApp phone number, delivery address, and state, then click Place Order to lock in your Order Reference.",
    },
    {
      number: "03",
      icon: Building2,
      title: "Make a Direct Bank Transfer",
      description:
        "On the Order Confirmation page, copy our verified Holla Collections bank account details with one click and transfer the exact order total from your banking app.",
    },
    {
      number: "04",
      icon: MessageCircle,
      title: "Confirm Payment on WhatsApp",
      description:
        "Tap the green Confirm Payment on WhatsApp button — your order reference, items, and total are pre-filled automatically. Simply attach your transfer receipt and send!",
    },
  ];

  const faqs = [
    {
      q: "How fast is payment confirmation?",
      a: "Once you send your transfer receipt on WhatsApp, our team verifies it promptly and updates your order status so dispatch can begin right away.",
    },
    {
      q: "Do you deliver outside Lagos?",
      a: "Yes! We deliver safely and reliably nationwide across all Nigerian states. Delivery timeline and logistics fee (where applicable) are confirmed with you directly on WhatsApp.",
    },
    {
      q: "Are your products authentic and sourced directly?",
      a: "Yes — we source directly from reliable suppliers in China so you get top-quality fashion, footwear, bags, gadgets, and home appliances at truly affordable prices.",
    },
    {
      q: "Can I ask questions before ordering?",
      a: `Absolutely! Tap any WhatsApp button on the site or message us directly on ${settings.whatsapp_number} and we will be happy to help.`,
    },
  ];

  return (
    <div className="bg-slate-50/50 dark:bg-[#060D1B] min-h-[75vh]">
      {/* Page Banner */}
      <div className="bg-gradient-to-r from-[#061E4A] via-[#0B3B8C] to-[#1D63DC] dark:from-[#040D21] dark:via-[#09245B] dark:to-[#1346A8] text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-widest text-sky-200 mb-2">
            Easy Bank Transfer + WhatsApp Checkout
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold text-white">
            How to Order &amp; Pay
          </h1>
          <p className="text-sm sm:text-base text-white/95 mt-2.5 max-w-2xl leading-relaxed">
            Shopping with Holla Collections is fast, safe, and completely
            transparent. Follow these 4 simple steps from cart to doorstep.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">
        {/* 4 Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step) => (
            <div
              key={step.number}
              className="rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0F1C34] p-7 shadow-xs flex flex-col"
            >
              <div className="flex items-center justify-between mb-5">
                <div className="h-12 w-12 rounded-2xl bg-[#EFF6FF] dark:bg-[#1D63DC]/20 text-[#0B3B8C] dark:text-sky-300 flex items-center justify-center">
                  <step.icon className="h-6 w-6" />
                </div>
                <span className="text-3xl font-bold text-blue-100 dark:text-slate-700">
                  {step.number}
                </span>
              </div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                {step.title}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-200 leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>

        {/* Guarantees Strip */}
        <div className="rounded-3xl bg-gradient-to-br from-[#061E4A] via-[#0B3B8C] to-[#1D63DC] dark:from-[#091A3D] dark:via-[#0B2D6E] dark:to-[#1346A8] text-white p-8 sm:p-10 shadow-lg">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-3">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-bold text-white">
                <Globe className="h-4 w-4 text-sky-200" />
                <span>Direct from China to Nigeria</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white">
                We Source. You Enjoy.
              </h2>
              <p className="text-sm sm:text-base text-white/95 leading-relaxed">
                Every order is verified by a real person on WhatsApp so you get
                clear updates from payment confirmation through fast, secure
                delivery.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-[#0B3B8C] hover:bg-sky-50 text-sm font-bold transition-colors"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>Start Shopping</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white text-sm font-bold transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Chat on WhatsApp ({settings.whatsapp_number})</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {[
                {
                  icon: ShieldCheck,
                  title: "Verified Transfers",
                  text: "Direct bank-to-bank payments only",
                },
                {
                  icon: Clock,
                  title: "Prompt Response",
                  text: "Fast WhatsApp receipt confirmation",
                },
                {
                  icon: Truck,
                  title: "Safe Shipping",
                  text: "Nationwide delivery across Nigeria",
                },
                {
                  icon: MessageCircle,
                  title: "Real Support",
                  text: `Call or chat ${settings.whatsapp_number}`,
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="rounded-2xl bg-white/12 border border-white/20 p-4 space-y-1"
                >
                  <card.icon className="h-5 w-5 text-sky-200" />
                  <h3 className="text-sm font-bold text-white">{card.title}</h3>
                  <p className="text-xs text-white/95">{card.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Frequently Asked Questions */}
        <div className="space-y-6">
          <div className="flex items-center gap-2.5">
            <HelpCircle className="h-6 w-6 text-[#0B3B8C] dark:text-sky-300" />
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {faqs.map((faq) => (
              <div
                key={faq.q}
                className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0F1C34] p-6 space-y-2"
              >
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {faq.q}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-200 leading-relaxed">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
