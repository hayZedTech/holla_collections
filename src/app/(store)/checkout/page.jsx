"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Loader2,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/context/CartContext";
import { formatNaira, NIGERIAN_STATES } from "@/lib/utils";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, clearCart } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryState, setDeliveryState] = useState("Lagos");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (items.length === 0) {
      toast.error("Your cart is empty.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: customerName,
          customer_phone: customerPhone,
          customer_email: customerEmail || null,
          delivery_address: deliveryAddress,
          delivery_state: deliveryState,
          notes: notes || null,
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            selectedSize: item.selectedSize,
            selectedColor: item.selectedColor,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not place order. Please try again.");
        return;
      }

      clearCart();
      toast.success("Order placed! Complete your transfer on the next page.");
      router.push(`/order/${data.order.order_number}`);
    } catch {
      toast.error("Network error while placing order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="h-16 w-16 rounded-2xl bg-[#EFF6FF] dark:bg-[#1D63DC]/20 text-[#0B3B8C] dark:text-sky-300 flex items-center justify-center mx-auto mb-4">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Your cart is empty
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-200 mt-2">
          Add some items to your cart before proceeding to checkout.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0B3B8C] dark:bg-[#1D63DC] hover:bg-[#07265E] text-white text-sm font-semibold"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-slate-50/50 dark:bg-[#060D1B] py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 dark:text-slate-200 hover:text-[#0B3B8C] dark:hover:text-sky-300 mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Continue Shopping</span>
        </Link>

        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-8">
          Checkout
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 bg-white dark:bg-[#0F1C34] rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-6"
          >
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Delivery Information
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-200 mt-1">
                Enter your details so we can confirm your transfer and deliver
                your order promptly.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Amina Bello"
                  className="w-full px-4 py-3 rounded-xl bg-white dark:bg-[#0A1324] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D63DC]/35 focus:border-[#1D63DC]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  Phone / WhatsApp Number *
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="e.g. 08012345678"
                  className="w-full px-4 py-3 rounded-xl bg-white dark:bg-[#0A1324] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D63DC]/35 focus:border-[#1D63DC]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  Email Address (Optional)
                </label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-4 py-3 rounded-xl bg-white dark:bg-[#0A1324] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D63DC]/35 focus:border-[#1D63DC]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  Delivery Address *
                </label>
                <textarea
                  rows={3}
                  required
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="House number, street name, bus stop / landmark"
                  className="w-full px-4 py-3 rounded-xl bg-white dark:bg-[#0A1324] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D63DC]/35 focus:border-[#1D63DC]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  State *
                </label>
                <select
                  value={deliveryState}
                  onChange={(e) => setDeliveryState(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-sm bg-white dark:bg-[#0A1324] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1D63DC]/35 focus:border-[#1D63DC]"
                >
                  {NIGERIAN_STATES.map((state) => (
                    <option key={state} value={state}>
                      {state}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  Order Note (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Preferred delivery time, instructions..."
                  className="w-full px-4 py-3 rounded-xl bg-white dark:bg-[#0A1324] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D63DC]/35 focus:border-[#1D63DC]"
                />
              </div>
            </div>

            <div className="rounded-2xl bg-[#EFF6FF] dark:bg-[#1D63DC]/15 border border-blue-200/80 dark:border-sky-500/30 p-4 flex items-start gap-3.5">
              <div className="h-10 w-10 rounded-xl bg-[#0B3B8C] dark:bg-[#1D63DC] text-white flex items-center justify-center shrink-0">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#0B3B8C] dark:text-sky-200">
                  Payment Method: Bank Transfer (Confirmed on WhatsApp)
                </h3>
                <p className="text-xs text-slate-700 dark:text-slate-100 mt-1 leading-relaxed">
                  After clicking <strong>Place Order</strong>, you will receive
                  your Order Reference and our Bank Account details to make your
                  transfer and send your receipt directly on WhatsApp.
                </p>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full bg-[#0B3B8C] dark:bg-[#1D63DC] hover:bg-[#07265E] dark:hover:bg-[#1552BE] disabled:opacity-60 text-white font-bold text-base shadow-lg shadow-blue-900/15 transition-all cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Creating Order...</span>
                </>
              ) : (
                <span>Place Order &amp; View Bank Details</span>
              )}
            </button>
          </form>

          <div className="lg:col-span-5 bg-white dark:bg-[#0F1C34] rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-7 shadow-xs space-y-5">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Order Summary
            </h2>

            <ul className="divide-y divide-slate-100 dark:divide-slate-800 max-h-96 overflow-y-auto pr-1">
              {items.map((item) => (
                <li key={item.key} className="py-3.5 flex gap-3.5">
                  <div className="relative h-16 w-16 rounded-xl bg-slate-50 dark:bg-[#0A1324] overflow-hidden shrink-0 border border-slate-200/70 dark:border-slate-700">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="64px"
                        className="object-contain p-1"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-slate-300">
                        <ShoppingBag className="h-5 w-5" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                      Qty: {item.quantity}
                      {item.selectedSize ? ` • Size: ${item.selectedSize}` : ""}
                      {item.selectedColor
                        ? ` • Color: ${item.selectedColor}`
                        : ""}
                    </p>
                    <p className="text-sm font-bold text-[#0B3B8C] dark:text-sky-300 mt-1">
                      {formatNaira(item.price * item.quantity)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-slate-600 dark:text-slate-200">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {formatNaira(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-200">
                <span>Delivery</span>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-300">
                  Confirmed on WhatsApp
                </span>
              </div>
              <div className="flex justify-between items-baseline pt-3 border-t border-slate-100 dark:border-slate-800">
                <span className="text-base font-bold text-slate-900 dark:text-white">
                  Total to Transfer
                </span>
                <span className="text-2xl font-bold text-[#0B3B8C] dark:text-sky-300">
                  {formatNaira(subtotal)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-200 pt-2">
              <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0" />
              <span>
                Need help? Confirm directly via WhatsApp right after checkout.
              </span>
              <MessageCircle className="h-4 w-4 text-emerald-500 shrink-0 ml-auto" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
