import { NextResponse } from "next/server";
import {
  createServerSupabaseClient,
  requireAdminUser,
} from "@/lib/supabase/server";
import { getStoreSettings } from "@/lib/data";
import { sendOrderStatusEmail } from "@/lib/email";

const ALLOWED_STATUSES = new Set([
  "pending_payment",
  "payment_confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
]);

export async function PATCH(request, context) {
  const { user, error: authError } = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error: authError }, { status: 401 });
  }

  const { id } = await context.params;
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const status = String(body.status || "");

    if (!ALLOWED_STATUSES.has(status)) {
      return NextResponse.json(
        { error: "Invalid order status." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("orders")
      .update({ status })
      .eq("id", id)
      .select("*, items:order_items(*)")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    let emailNotification = { sent: false, skipped: true };
    try {
      const settings = await getStoreSettings();
      emailNotification = await sendOrderStatusEmail(data, status, settings);
    } catch (emailErr) {
      console.error("[Orders] Failed to send status email:", emailErr);
    }

    return NextResponse.json({ order: data, emailNotification });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update order.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(_request, context) {
  const { user, error: authError } = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error: authError }, { status: 401 });
  }

  const { id } = await context.params;
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 500 }
    );
  }

  const { error } = await supabase.from("orders").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ deleted: true });
}
