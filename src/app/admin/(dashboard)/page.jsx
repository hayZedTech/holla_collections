import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Banknote,
  Building2,
  Clock,
  FolderKanban,
  LayoutTemplate,
  Package,
  Plus,
  ShoppingCart,
} from "lucide-react";
import {
  getCategories,
  getOrders,
  getProducts,
  getStoreSettings,
} from "@/lib/data";
import { formatNaira, ORDER_STATUS_META } from "@/lib/utils";
import { ResponsiveMobileCard } from "@/components/admin/ResponsiveMobileCard";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const [products, orders, categories, settings] = await Promise.all([
    getProducts({ includeInactive: true }),
    getOrders(),
    getCategories(),
    getStoreSettings(),
  ]);

  const totalProducts = products.length;
  const lowStockCount = products.filter((p) => p.stock <= 3).length;
  const pendingOrders = orders.filter((o) => o.status === "pending_payment");
  const confirmedRevenue = orders
    .filter((o) =>
      ["payment_confirmed", "processing", "shipped", "delivered"].includes(
        o.status
      )
    )
    .reduce((sum, o) => sum + Number(o.total), 0);

  const recentOrders = orders.slice(0, 6);
  const bankConfigured = Boolean(
    settings.bank_name && settings.account_name && settings.account_number
  );

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Dashboard Overview
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-200 mt-1">
            Manage {settings.store_name} products, categories, storefront texts,
            and bank transfer orders.
          </p>
        </div>

        <Link
          href="/admin/products"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#0B3B8C] dark:bg-[#1D63DC] hover:bg-[#07265E] text-white text-sm font-semibold shadow-sm transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>Add New Product</span>
        </Link>
      </div>

      {/* Bank Setup Reminder if blank */}
      {!bankConfigured && (
        <div className="rounded-2xl bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <Building2 className="h-5 w-5 text-amber-600 dark:text-amber-300 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-amber-900 dark:text-amber-200">
                Set up your Bank Transfer details
              </p>
              <p className="text-xs text-amber-800 dark:text-amber-100/90 mt-0.5">
                Add your Bank Name, Account Name, and Account Number so
                customers see them right after checkout.
              </p>
            </div>
          </div>
          <Link
            href="/admin/settings"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shrink-0 self-start sm:self-center"
          >
            <span>Add Bank Details</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#0F1C34] rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-200">
              Total Products
            </span>
            <div className="h-9 w-9 rounded-xl bg-[#EFF6FF] dark:bg-[#1D63DC]/20 text-[#0B3B8C] dark:text-sky-300 flex items-center justify-center">
              <Package className="h-4.5 w-4.5" />
            </div>
          </div>
          <p className="text-3xl font-bold text-slate-900 dark:text-white mt-3">
            {totalProducts}
          </p>
        </div>

        <div className="bg-white dark:bg-[#0F1C34] rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-200">
              Low / Out of Stock
            </span>
            <div className="h-9 w-9 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-300 flex items-center justify-center">
              <AlertTriangle className="h-4.5 w-4.5" />
            </div>
          </div>
          <p className="text-3xl font-bold text-slate-900 dark:text-white mt-3">
            {lowStockCount}
          </p>
        </div>

        <div className="bg-white dark:bg-[#0F1C34] rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-200">
              Pending Transfers
            </span>
            <div className="h-9 w-9 rounded-xl bg-blue-50 dark:bg-sky-500/15 text-[#1D63DC] dark:text-sky-300 flex items-center justify-center">
              <Clock className="h-4.5 w-4.5" />
            </div>
          </div>
          <p className="text-3xl font-bold text-slate-900 dark:text-white mt-3">
            {pendingOrders.length}
          </p>
        </div>

        <div className="bg-white dark:bg-[#0F1C34] rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-200">
              Confirmed Revenue
            </span>
            <div className="h-9 w-9 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 flex items-center justify-center">
              <Banknote className="h-4.5 w-4.5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-3">
            {formatNaira(confirmedRevenue)}
          </p>
        </div>
      </div>

      {/* Quick Control Center */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          href="/admin/settings"
          className="group bg-white dark:bg-[#0F1C34] rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 hover:border-[#1D63DC]/50 transition-all flex items-start gap-3.5"
        >
          <div className="h-10 w-10 rounded-xl bg-[#EFF6FF] dark:bg-[#1D63DC]/20 text-[#0B3B8C] dark:text-sky-300 flex items-center justify-center shrink-0">
            <LayoutTemplate className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-[#0B3B8C] dark:group-hover:text-sky-300">
              Edit Hero, Phones &amp; Socials
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
              Update homepage texts, WhatsApp numbers, Instagram &amp; TikTok.
            </p>
          </div>
        </Link>

        <Link
          href="/admin/categories"
          className="group bg-white dark:bg-[#0F1C34] rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 hover:border-[#1D63DC]/50 transition-all flex items-start gap-3.5"
        >
          <div className="h-10 w-10 rounded-xl bg-[#EFF6FF] dark:bg-[#1D63DC]/20 text-[#0B3B8C] dark:text-sky-300 flex items-center justify-center shrink-0">
            <FolderKanban className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-[#0B3B8C] dark:group-hover:text-sky-300">
              Categories ({categories.length} active)
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
              Toggle departments on/off from the 20-item Category Library.
            </p>
          </div>
        </Link>

        <Link
          href="/admin/orders"
          className="group bg-white dark:bg-[#0F1C34] rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 hover:border-[#1D63DC]/50 transition-all flex items-start gap-3.5"
        >
          <div className="h-10 w-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 flex items-center justify-center shrink-0">
            <ShoppingCart className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-[#0B3B8C] dark:group-hover:text-sky-300">
              Manage Transfer Orders
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
              Confirm bank transfers &amp; message buyers directly on WhatsApp.
            </p>
          </div>
        </Link>
      </div>

      {/* Recent Orders */}
      <div className="bg-white dark:bg-[#0F1C34] rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Recent Orders
          </h2>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#0B3B8C] dark:text-sky-300 hover:underline"
          >
            <span>View All</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="p-10 text-center">
            <ShoppingCart className="h-10 w-10 text-slate-400 dark:text-slate-500 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700 dark:text-white">
              No orders yet
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-200 mt-1">
              Customer bank transfer orders will appear here as soon as they
              check out.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table (md / >= 768px) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 dark:bg-[#0B1528] text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-200">
                  <tr>
                    <th className="px-6 py-3">Order Ref</th>
                    <th className="px-6 py-3">Customer</th>
                    <th className="px-6 py-3">State</th>
                    <th className="px-6 py-3">Total</th>
                    <th className="px-6 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {recentOrders.map((order) => {
                    const meta =
                      ORDER_STATUS_META[order.status] ||
                      ORDER_STATUS_META.pending_payment;
                    return (
                      <tr
                        key={order.id}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                      >
                        <td className="px-6 py-3.5 font-bold font-mono text-[#0B3B8C] dark:text-sky-300">
                          {order.order_number}
                        </td>
                        <td className="px-6 py-3.5">
                          <p className="font-semibold text-slate-900 dark:text-white">
                            {order.customer_name}
                          </p>
                          <p className="text-xs text-slate-600 dark:text-slate-300">
                            {order.customer_phone}
                          </p>
                        </td>
                        <td className="px-6 py-3.5 text-slate-700 dark:text-slate-200">
                          {order.delivery_state}
                        </td>
                        <td className="px-6 py-3.5 font-bold text-slate-900 dark:text-white">
                          {formatNaira(Number(order.total))}
                        </td>
                        <td className="px-6 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${meta.colorClass}`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`}
                            />
                            {meta.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile 3-Tier Cards (< 768px) */}
            <div className="md:hidden p-3.5 space-y-3 bg-slate-50/50 dark:bg-[#0B1528]">
              {recentOrders.map((order) => {
                const meta =
                  ORDER_STATUS_META[order.status] ||
                  ORDER_STATUS_META.pending_payment;
                return (
                  <ResponsiveMobileCard
                    key={order.id}
                    avatar={
                      <div className="h-9 w-9 rounded-xl bg-[#EFF6FF] dark:bg-[#1D63DC]/20 text-[#0B3B8C] dark:text-sky-300 flex items-center justify-center">
                        <ShoppingCart className="h-4.5 w-4.5" />
                      </div>
                    }
                    title={order.customer_name}
                    subtitle={order.order_number}
                    badge={
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${meta.colorClass}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`}
                        />
                        {meta.label}
                      </span>
                    }
                    rows={[
                      { label: "Phone", value: order.customer_phone },
                      { label: "State", value: order.delivery_state },
                      {
                        label: "Total",
                        value: (
                          <span className="text-[#0B3B8C] dark:text-sky-300">
                            {formatNaira(Number(order.total))}
                          </span>
                        ),
                      },
                    ]}
                    actions={
                      <Link
                        href="/admin/orders"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#EFF6FF] dark:bg-[#1D63DC]/20 text-[#0B3B8C] dark:text-sky-200 text-xs font-bold"
                      >
                        <span>Manage Order</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    }
                  />
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
