"use client";

import React, { useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  MessageCircle,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import {
  buildCustomerWhatsAppUrl,
  formatNaira,
  ORDER_STATUS_META,
} from "@/lib/utils";
import { confirmAction } from "@/lib/swal";

const ALL_STATUSES = [
  "pending_payment",
  "payment_confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

export function OrderManager({ initialOrders }) {
  const [orders, setOrders] = useState(initialOrders);
  const [statusFilter, setStatusFilter] = useState("all");
  const [expandedId, setExpandedId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const filteredOrders = useMemo(() => {
    if (statusFilter === "all") return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  async function handleStatusChange(order, nextStatus) {
    if (nextStatus === "cancelled" && order.status !== "cancelled") {
      const confirmed = await confirmAction({
        title: `Cancel order ${order.order_number}?`,
        text: `Are you sure you want to mark ${order.customer_name}'s order as cancelled?`,
        confirmText: "Yes, cancel order",
        icon: "warning",
        isDanger: true,
      });
      if (!confirmed) return;
    }

    setUpdatingId(order.id);
    try {
      const res = await fetch(`/api/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not update order status.");
        return;
      }
      setOrders((prev) =>
        prev.map((o) => (o.id === order.id ? data.order : o))
      );
      toast.success(
        `Order marked as ${ORDER_STATUS_META[nextStatus].label}`
      );
    } catch {
      toast.error("Network error while updating status.");
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleDeleteOrder(order) {
    const confirmed = await confirmAction({
      title: `Delete order ${order.order_number}?`,
      text: `This will permanently delete ${order.customer_name}'s order record. This cannot be undone.`,
      confirmText: "Yes, delete order",
      icon: "warning",
      isDanger: true,
    });
    if (!confirmed) return;

    const res = await fetch(`/api/orders/${order.id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("Failed to delete order.");
      return;
    }
    setOrders((prev) => prev.filter((o) => o.id !== order.id));
    toast.success("Order deleted");
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Orders
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-200 mt-1">
          Verify bank transfers, confirm payments on WhatsApp, and track
          delivery progress.
        </p>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setStatusFilter("all")}
          className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer ${
            statusFilter === "all"
              ? "bg-[#0B3B8C] dark:bg-[#1D63DC] text-white"
              : "bg-white dark:bg-[#0F1C34] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
          }`}
        >
          All ({orders.length})
        </button>
        {ALL_STATUSES.map((status) => {
          const count = orders.filter((o) => o.status === status).length;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer ${
                statusFilter === status
                  ? "bg-[#0B3B8C] dark:bg-[#1D63DC] text-white"
                  : "bg-white dark:bg-[#0F1C34] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
              }`}
            >
              {ORDER_STATUS_META[status].label} ({count})
            </button>
          );
        })}
      </div>

      {filteredOrders.length === 0 ? (
        <div className="bg-white dark:bg-[#0F1C34] rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 p-12 text-center">
          <ShoppingCart className="h-12 w-12 text-slate-400 dark:text-slate-500 mx-auto mb-3" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            No orders in this view
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-200 mt-1">
            Orders placed by customers at checkout will show up here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredOrders.map((order) => {
            const expanded = expandedId === order.id;
            const meta =
              ORDER_STATUS_META[order.status] ||
              ORDER_STATUS_META.pending_payment;

            return (
              <div
                key={order.id}
                className="bg-white dark:bg-[#0F1C34] rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden"
              >
                <div className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-start sm:items-center gap-4">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId(expanded ? null : order.id)
                      }
                      className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-100 cursor-pointer shrink-0"
                      aria-label="Toggle order details"
                    >
                      {expanded ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </button>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-[#0B3B8C] dark:text-sky-300">
                          {order.order_number}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${meta.colorClass}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`}
                          />
                          {meta.label}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white mt-1">
                        {order.customer_name} •{" "}
                        <span className="font-normal text-slate-700 dark:text-slate-200">
                          {order.customer_phone}
                        </span>
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                        {order.delivery_state} •{" "}
                        {new Date(order.created_at).toLocaleString("en-NG", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 md:justify-end">
                    <p className="text-lg font-bold text-slate-900 dark:text-white mr-2">
                      {formatNaira(Number(order.total))}
                    </p>

                    <select
                      value={order.status}
                      disabled={updatingId === order.id}
                      onChange={(e) =>
                        handleStatusChange(order, e.target.value)
                      }
                      className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A1324] text-xs font-semibold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1D63DC]/35 cursor-pointer"
                    >
                      {ALL_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {ORDER_STATUS_META[st].label}
                        </option>
                      ))}
                    </select>

                    <a
                      href={buildCustomerWhatsAppUrl(
                        order.customer_phone,
                        order.order_number,
                        order.customer_name
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 hover:bg-emerald-100 dark:hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 text-xs font-bold transition-colors"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>WhatsApp</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => handleDeleteOrder(order)}
                      className="p-2 rounded-xl text-slate-400 dark:text-slate-300 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/15 cursor-pointer"
                      aria-label="Delete order"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {expanded && (
                  <div className="px-5 pb-5 pt-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0B1528] space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                      <div>
                        <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                          Delivery Address
                        </p>
                        <p className="text-slate-900 dark:text-white mt-0.5">
                          {order.delivery_address}, {order.delivery_state}
                        </p>
                      </div>
                      {order.notes && (
                        <div>
                          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                            Customer Note
                          </p>
                          <p className="text-slate-900 dark:text-white mt-0.5">
                            {order.notes}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="bg-white dark:bg-[#0F1C34] rounded-xl border border-slate-200/70 dark:border-slate-800 overflow-hidden">
                      <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                        {(order.items || []).map((item) => (
                          <li
                            key={item.id}
                            className="px-4 py-3 flex items-center justify-between text-sm"
                          >
                            <div>
                              <p className="font-bold text-slate-900 dark:text-white">
                                {item.product_name}
                              </p>
                              <p className="text-xs text-slate-600 dark:text-slate-300">
                                {formatNaira(Number(item.unit_price))} ×{" "}
                                {item.quantity}
                                {item.selected_size
                                  ? ` • Size: ${item.selected_size}`
                                  : ""}
                                {item.selected_color
                                  ? ` • Color: ${item.selected_color}`
                                  : ""}
                              </p>
                            </div>
                            <p className="font-bold text-[#0B3B8C] dark:text-sky-300">
                              {formatNaira(Number(item.line_total))}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
