import React from "react";
import { getOrders } from "@/lib/data";
import { OrderManager } from "@/components/admin/OrderManager";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const orders = await getOrders();
  return <OrderManager initialOrders={orders} />;
}
