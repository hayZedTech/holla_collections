import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import {
  createAdminSupabaseClient,
  createServerSupabaseClient,
  requireAdminUser,
} from "@/lib/supabase/server";
import { getStoreSettings } from "@/lib/data";
import { sendNewOrderEmails } from "@/lib/email";

export async function GET() {
  const { user, error: authError } = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error: authError }, { status: 401 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ orders: [] });
  }

  const { data, error } = await supabase
    .from("orders")
    .select("*, items:order_items(*)")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ orders: data ?? [] });
}

export async function POST(request) {
  const supabase =
    createAdminSupabaseClient() || (await createServerSupabaseClient());

  if (!supabase) {
    return NextResponse.json(
      { error: "Store database is not configured yet." },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const customerName = String(body.customer_name || "").trim();
    const customerPhone = String(body.customer_phone || "").trim();
    const customerEmail = body.customer_email
      ? String(body.customer_email).trim()
      : null;
    const deliveryAddress = String(body.delivery_address || "").trim();
    const deliveryState = String(body.delivery_state || "").trim();
    const notes = body.notes ? String(body.notes).trim() : null;
    const items = Array.isArray(body.items) ? body.items : [];

    if (!customerName || !customerPhone || !deliveryAddress || !deliveryState) {
      return NextResponse.json(
        {
          error:
            "Please fill in your full name, phone number, delivery address, and state.",
        },
        { status: 400 }
      );
    }

    if (items.length === 0) {
      return NextResponse.json(
        { error: "Your cart is empty." },
        { status: 400 }
      );
    }

    const productIds = Array.from(
      new Set(items.map((i) => i.productId).filter(Boolean))
    );

    const { data: dbProducts, error: productsError } = await supabase
      .from("products")
      .select("id, name, price, stock, images, is_active")
      .in("id", productIds);

    if (productsError || !dbProducts || dbProducts.length === 0) {
      return NextResponse.json(
        { error: "Could not verify selected products." },
        { status: 400 }
      );
    }

    const productMap = new Map(dbProducts.map((p) => [p.id, p]));
    const validatedItems = [];
    let subtotal = 0;

    for (const item of items) {
      const dbProduct = productMap.get(item.productId);
      if (!dbProduct || !dbProduct.is_active) {
        return NextResponse.json(
          { error: "One or more products in your cart are no longer available." },
          { status: 400 }
        );
      }

      const qty = Math.max(1, Math.floor(Number(item.quantity) || 1));
      if (dbProduct.stock < qty) {
        return NextResponse.json(
          {
            error: `Only ${dbProduct.stock} unit(s) of "${dbProduct.name}" left in stock.`,
          },
          { status: 400 }
        );
      }

      const unitPrice = Number(dbProduct.price);
      const lineTotal = unitPrice * qty;
      subtotal += lineTotal;

      const images = Array.isArray(dbProduct.images) ? dbProduct.images : [];

      validatedItems.push({
        product_id: dbProduct.id,
        product_name: dbProduct.name,
        product_image: images[0]?.url ?? null,
        selected_size: item.selectedSize || null,
        selected_color: item.selectedColor || null,
        unit_price: unitPrice,
        quantity: qty,
        line_total: lineTotal,
      });
    }

    const randomPart = Math.floor(100000 + Math.random() * 900000);
    const orderNumber = `HC-${randomPart}`;

    const { data: createdOrder, error: orderError } = await supabase
      .from("orders")
      .insert({
        order_number: orderNumber,
        customer_name: customerName,
        customer_phone: customerPhone,
        customer_email: customerEmail,
        delivery_address: deliveryAddress,
        delivery_state: deliveryState,
        notes,
        subtotal,
        total: subtotal,
        status: "pending_payment",
      })
      .select("*")
      .single();

    if (orderError || !createdOrder) {
      return NextResponse.json(
        { error: orderError?.message || "Failed to place order." },
        { status: 500 }
      );
    }

    const orderItemsPayload = validatedItems.map((item) => ({
      ...item,
      order_id: createdOrder.id,
    }));

    const { error: itemsError } = await supabase
      .from("order_items")
      .insert(orderItemsPayload);

    if (itemsError) {
      await supabase.from("orders").delete().eq("id", createdOrder.id);
      return NextResponse.json(
        { error: itemsError.message },
        { status: 500 }
      );
    }

    for (const item of validatedItems) {
      const dbProduct = productMap.get(item.product_id);
      if (dbProduct) {
        const nextStock = Math.max(0, Number(dbProduct.stock) - item.quantity);
        await supabase
          .from("products")
          .update({ stock: nextStock })
          .eq("id", item.product_id);
      }
    }

    revalidateTag("products", { expire: 0 });

    const fullOrder = {
      ...createdOrder,
      items: orderItemsPayload,
    };

    // Send Brevo transactional emails (admin new-order alert + customer confirmation)
    // Safely awaited with catch so email issues never block checkout
    try {
      const settings = await getStoreSettings();
      await sendNewOrderEmails(fullOrder, settings);
    } catch (emailErr) {
      console.error("[Orders] Failed to send order emails:", emailErr);
    }

    return NextResponse.json(
      {
        order: fullOrder,
      },
      { status: 201 }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to create order.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
