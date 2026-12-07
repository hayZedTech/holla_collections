"use client";

import React, { useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Eye,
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
import { ResponsiveMobileCard } from "@/components/admin/ResponsiveMobileCard";
import { TablePagination } from "@/components/admin/TablePagination";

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
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;

  const filteredOrders = useMemo(() => {
    if (statusFilter === "all") return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedOrders = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredOrders.slice(start, start + PAGE_SIZE);
  }, [filteredOrders, safePage]);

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
        data.emailNotification?.sent
          ? `Order marked as ${ORDER_STATUS_META[nextStatus].label} — email sent to customer!`
          : `Order marked as ${ORDER_STATUS_META[nextStatus].label}`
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

      {/* Status Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => {
            setStatusFilter("all");
            setPage(1);
          }}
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
              onClick={() => {
                setStatusFilter(status);
                setPage(1);
              }}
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
        <>
          {/* Desktop Table (md / >= 768px) */}
          <div className="hidden md:block bg-white dark:bg-[#0F1C34] rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 dark:bg-[#0B1528] text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-200">
                  <tr>
                    <th className="px-5 py-3.5">Order Ref</th>
                    <th className="px-5 py-3.5">Customer</th>
                    <th className="px-5 py-3.5">State</th>
                    <th className="px-5 py-3.5">Total</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {paginatedOrders.map((order) => {
                    const expanded = expandedId === order.id;
                    const meta =
                      ORDER_STATUS_META[order.status] ||
                      ORDER_STATUS_META.pending_payment;

                    return (
                      <React.Fragment key={order.id}>
                        <tr className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                          <td className="px-5 py-3.5">
                            <p className="font-bold font-mono text-[#0B3B8C] dark:text-sky-300">
                              {order.order_number}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-300">
                              {new Date(order.created_at).toLocaleDateString(
                                "en-NG",
                                { dateStyle: "medium" }
                              )}
                            </p>
                          </td>
                          <td className="px-5 py-3.5">
                            <p className="font-semibold text-slate-900 dark:text-white">
                              {order.customer_name}
                            </p>
                            <p className="text-xs text-slate-600 dark:text-slate-300">
                              {order.customer_phone}
                            </p>
                          </td>
                          <td className="px-5 py-3.5 text-slate-700 dark:text-slate-200">
                            {order.delivery_state}
                          </td>
                          <td className="px-5 py-3.5 font-bold text-slate-900 dark:text-white">
                            {formatNaira(Number(order.total))}
                          </td>
                          <td className="px-5 py-3.5">
                            <select
                              value={order.status}
                              disabled={updatingId === order.id}
                              onChange={(e) =>
                                handleStatusChange(order, e.target.value)
                              }
                              className={`px-2.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer focus:outline-none ${meta.colorClass}`}
                            >
                              {ALL_STATUSES.map((st) => (
                                <option
                                  key={st}
                                  value={st}
                                  className="bg-white text-slate-900"
                                >
                                  {ORDER_STATUS_META[st].label}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedId(expanded ? null : order.id)
                                }
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-100 cursor-pointer"
                              >
                                {expanded ? (
                                  <ChevronUp className="h-3.5 w-3.5" />
                                ) : (
                                  <ChevronDown className="h-3.5 w-3.5" />
                                )}
                                <span>Items</span>
                              </button>

                              <a
                                href={buildCustomerWhatsAppUrl(
                                  order.customer_phone,
                                  order.order_number,
                                  order.customer_name
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 hover:bg-emerald-100 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 text-xs font-bold"
                              >
                                <MessageCircle className="h-3.5 w-3.5" />
                                <span>WhatsApp</span>
                              </a>

                              <button
                                type="button"
                                onClick={() => handleDeleteOrder(order)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/15 cursor-pointer"
                                aria-label="Delete order"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>

                        {expanded && (
                          <tr className="bg-slate-50/70 dark:bg-[#0B1528]">
                            <td colSpan={6} className="px-6 py-4 space-y-3">
                              <div className="grid grid-cols-2 gap-4 text-xs">
                                <div>
                                  <p className="font-semibold text-slate-500 dark:text-slate-300">
                                    Delivery Address
                                  </p>
                                  <p className="text-slate-900 dark:text-white mt-0.5">
                                    {order.delivery_address},{" "}
                                    {order.delivery_state}
                                  </p>
                                </div>
                                {order.notes && (
                                  <div>
                                    <p className="font-semibold text-slate-500 dark:text-slate-300">
                                      Customer Note
                                    </p>
                                    <p className="text-slate-900 dark:text-white mt-0.5">
                                      {order.notes}
                                    </p>
                                  </div>
                                )}
                              </div>

                              <ul className="bg-white dark:bg-[#0F1C34] rounded-xl border border-slate-200/70 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
                                {(order.items || []).map((item) => (
                                  <li
                                    key={item.id}
                                    className="px-4 py-2.5 flex items-center justify-between text-xs sm:text-sm"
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
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile 3-Tier Cards (< 768px) */}
          <div className="md:hidden space-y-3">
            {paginatedOrders.map((order) => {
              const expanded = expandedId === order.id;
              const meta =
                ORDER_STATUS_META[order.status] ||
                ORDER_STATUS_META.pending_payment;

              return (
                <ResponsiveMobileCard
                  key={order.id}
                  avatar={
                    <div className="h-10 w-10 rounded-xl bg-[#EFF6FF] dark:bg-[#1D63DC]/20 text-[#0B3B8C] dark:text-sky-300 flex items-center justify-center">
                      <ShoppingCart className="h-5 w-5" />
                    </div>
                  }
                  title={order.customer_name}
                  subtitle={`${order.order_number} • ${order.customer_phone}`}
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
                    {
                      label: "Total",
                      value: (
                        <span className="text-[#0B3B8C] dark:text-sky-300">
                          {formatNaira(Number(order.total))}
                        </span>
                      ),
                    },
                    {
                      label: "State",
                      value: order.delivery_state,
                    },
                    {
                      label: "Items",
                      value: `${(order.items || []).length} item${(order.items || []).length === 1 ? "" : "s"}`,
                    },
                    {
                      label: "Placed",
                      value: new Date(order.created_at).toLocaleDateString(
                        "en-NG",
                        { dateStyle: "medium" }
                      ),
                    },
                  ]}
                  actions={
                    <>
                      <select
                        value={order.status}
                        disabled={updatingId === order.id}
                        onChange={(e) =>
                          handleStatusChange(order, e.target.value)
                        }
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A1324] text-xs font-semibold text-slate-800 dark:text-white cursor-pointer"
                      >
                        {ALL_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {ORDER_STATUS_META[st].label}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(expanded ? null : order.id)
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#EFF6FF] dark:bg-[#1D63DC]/20 text-[#0B3B8C] dark:text-sky-200 text-xs font-bold cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>{expanded ? "Hide" : "View"}</span>
                      </button>

                      <a
                        href={buildCustomerWhatsAppUrl(
                          order.customer_phone,
                          order.order_number,
                          order.customer_name
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 text-xs font-bold"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>Chat</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => handleDeleteOrder(order)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-300 text-xs font-bold cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete</span>
                      </button>
                    </>
                  }
                >
                  {expanded && (
                    <div className="rounded-xl bg-slate-50 dark:bg-[#0B1528] p-3 space-y-2 text-xs">
                      <p className="text-slate-700 dark:text-slate-200">
                        <strong className="text-slate-900 dark:text-white">
                          Address:
                        </strong>{" "}
                        {order.delivery_address}, {order.delivery_state}
                      </p>
                      {order.notes && (
                        <p className="text-slate-700 dark:text-slate-200">
                          <strong className="text-slate-900 dark:text-white">
                            Note:
                          </strong>{" "}
                          {order.notes}
                        </p>
                      )}
                      <ul className="divide-y divide-slate-200/70 dark:divide-slate-800 pt-1">
                        {(order.items || []).map((item) => (
                          <li
                            key={item.id}
                            className="py-1.5 flex items-center justify-between gap-2"
                          >
                            <span className="text-slate-800 dark:text-slate-100 truncate">
                              {item.product_name} × {item.quantity}
                            </span>
                            <span className="font-bold text-[#0B3B8C] dark:text-sky-300 shrink-0">
                              {formatNaira(Number(item.line_total))}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </ResponsiveMobileCard>
              );
            })}
          </div>

          <TablePagination
            currentPage={safePage}
            totalItems={filteredOrders.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
