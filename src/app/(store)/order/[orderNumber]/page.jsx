import React from "react";
import { notFound } from "next/navigation";
import { getOrderByNumber, getStoreSettings } from "@/lib/data";
import { OrderPaymentClient } from "@/components/store/OrderPaymentClient";

export const dynamic = "force-dynamic";

export default async function OrderConfirmationPage({ params }) {
  const { orderNumber } = await params;
  const [order, settings] = await Promise.all([
    getOrderByNumber(orderNumber),
    getStoreSettings(),
  ]);

  if (!order) {
    notFound();
  }

  return <OrderPaymentClient order={order} settings={settings} />;
}
