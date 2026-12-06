"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Building2,
  Check,
  CheckCircle2,
  Copy,
  MessageCircle,
  ShoppingBag,
} from "lucide-react";
import { toast } from "sonner";
import {
  buildOrderWhatsAppUrl,
  formatNaira,
  ORDER_STATUS_META,
} from "@/lib/utils";

export function OrderPaymentClient({ order, settings }) {
  const [copiedField, setCopiedField] = useState(null);

  const whatsappUrl = buildOrderWhatsAppUrl(order, settings.whatsapp_number);
  const statusMeta =
    ORDER_STATUS_META[order.status] || ORDER_STATUS_META.pending_payment;

  async function copyToClipboard(label, value) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(label);
      toast.success(`${label} copied!`);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      toast.error("Could not copy automatically.");
    }
  }

  const hasBankDetails = Boolean(
    settings.bank_name && settings.account_name && settings.account_number
  );

  return (
    <div className="bg-slate-50/50 dark:bg-[#060D1B] py-10 sm:py-14">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="bg-white dark:bg-[#0F1C34] rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 text-center shadow-xs">
          <div className="h-16 w-16 rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${statusMeta.colorClass}`}
          >
            <span className={`h-2 w-2 rounded-full ${statusMeta.dotClass}`} />
            {statusMeta.label}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-3">
            Order Received!
          </h1>
          <p className="text-sm sm:text-base text-slate-700 dark:text-slate-100 mt-1.5">
            Thank you, <strong>{order.customer_name}</strong>. Complete your
            bank transfer below and tap the WhatsApp button to confirm.
          </p>

          <div className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#EFF6FF] dark:bg-[#1D63DC]/20 border border-blue-200/80 dark:border-sky-500/30">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-100">
              Order Reference:
            </span>
            <span className="text-sm font-bold text-[#0B3B8C] dark:text-sky-200">
              {order.order_number}
            </span>
            <button
              type="button"
              onClick={() =>
                copyToClipboard("Order Reference", order.order_number)
              }
              className="p-1 text-[#0B3B8C] dark:text-sky-200 hover:text-[#1D63DC] cursor-pointer"
              aria-label="Copy order reference"
            >
              {copiedField === "Order Reference" ? (
                <Check className="h-3.5 w-3.5 text-emerald-500" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Bank Transfer Details Card — crisp bright white subtexts */}
        <div className="bg-gradient-to-br from-[#061E4A] via-[#0B3B8C] to-[#1D63DC] text-white rounded-3xl p-5 sm:p-8 shadow-lg space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
                <Building2 className="h-6 w-6 text-sky-200" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-sky-200">
                  Step 1 — Bank Transfer
                </p>
                <h2 className="text-lg sm:text-xl font-bold text-white">
                  Transfer Payment Details
                </h2>
              </div>
            </div>
            <div className="sm:text-right bg-white/10 sm:bg-transparent rounded-2xl px-4 py-2.5 sm:p-0">
              <p className="text-xs font-semibold text-white/90">Exact Amount</p>
              <p className="text-xl sm:text-2xl font-bold text-white">
                {formatNaira(Number(order.total))}
              </p>
            </div>
          </div>

          {hasBankDetails ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="rounded-2xl bg-white/12 border border-white/20 p-4">
                <p className="text-xs font-medium text-white/90">Bank Name</p>
                <p className="text-sm sm:text-base font-bold text-white mt-1">
                  {settings.bank_name}
                </p>
              </div>
              <div className="rounded-2xl bg-white/12 border border-white/20 p-4">
                <p className="text-xs font-medium text-white/90">
                  Account Name
                </p>
                <p className="text-sm sm:text-base font-bold text-white mt-1">
                  {settings.account_name}
                </p>
              </div>
              <div className="rounded-2xl bg-white/18 border border-white/30 p-4 flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-medium text-white/95">
                    Account Number
                  </p>
                  <p className="text-base sm:text-lg font-bold tracking-wider text-white mt-0.5">
                    {settings.account_number}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    copyToClipboard("Account Number", settings.account_number)
                  }
                  className="p-2 rounded-xl bg-white/20 hover:bg-white/30 transition-colors cursor-pointer"
                  aria-label="Copy account number"
                >
                  {copiedField === "Account Number" ? (
                    <Check className="h-4 w-4 text-emerald-300" />
                  ) : (
                    <Copy className="h-4 w-4 text-white" />
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-white/12 border border-white/20 p-4 text-sm text-white">
              Bank account details haven&apos;t been set in Store Settings yet.
              Please tap the WhatsApp button below to receive our transfer
              details directly from Holla Collections.
            </div>
          )}

          <div className="pt-2 border-t border-white/20 space-y-3">
            <p className="text-xs sm:text-sm text-white/95">
              <strong>Step 2:</strong> Tap the button below to open WhatsApp
              with your complete order details pre-filled, then send your
              transfer receipt.
            </p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-base shadow-lg shadow-emerald-950/25 transition-all"
            >
              <MessageCircle className="h-5 w-5" />
              <span>I&apos;ve Made the Transfer — Confirm on WhatsApp</span>
            </a>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0F1C34] rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-5">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Order Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-slate-50 dark:bg-[#0A1324] rounded-2xl p-4">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-300">
                Customer
              </p>
              <p className="font-bold text-slate-900 dark:text-white">
                {order.customer_name}
              </p>
              <p className="text-slate-700 dark:text-slate-200">
                {order.customer_phone}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-300">
                Delivery Address
              </p>
              <p className="font-medium text-slate-900 dark:text-white">
                {order.delivery_address}
              </p>
              <p className="text-slate-700 dark:text-slate-200">
                {order.delivery_state}
              </p>
            </div>
          </div>

          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {(order.items || []).map((item) => (
              <li
                key={item.id}
                className="py-3 flex items-center justify-between gap-4 text-sm"
              >
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">
                    {item.product_name}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {formatNaira(Number(item.unit_price))} × {item.quantity}
                    {item.selected_size ? ` • Size: ${item.selected_size}` : ""}
                    {item.selected_color
                      ? ` • Color: ${item.selected_color}`
                      : ""}
                  </p>
                </div>
                <p className="font-bold text-[#0B3B8C] dark:text-sky-300 shrink-0">
                  {formatNaira(Number(item.line_total))}
                </p>
              </li>
            ))}
          </ul>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span className="text-base font-bold text-slate-900 dark:text-white">
              Total
            </span>
            <span className="text-xl font-bold text-[#0B3B8C] dark:text-sky-300">
              {formatNaira(Number(order.total))}
            </span>
          </div>
        </div>

        <div className="text-center">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#0B3B8C] dark:text-sky-300 hover:underline"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Continue Shopping</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
