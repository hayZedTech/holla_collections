import { NextResponse } from "next/server";
import { getStoreSettings } from "@/lib/data";
import { isBrevoConfigured, sendSupportMessageEmails } from "@/lib/email";

const ALLOWED_TOPICS = new Set([
  "Order Issue",
  "Delivery Complaint",
  "Product Inquiry",
  "Return / Refund",
  "Payment Verification",
  "General Support",
]);

export async function POST(request) {
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim();
    const phone = String(body.phone || "").trim();
    const rawTopic = String(body.topic || "General Support").trim();
    const topic = ALLOWED_TOPICS.has(rawTopic) ? rawTopic : "General Support";
    const orderNumber = String(body.order_number || "").trim();
    const subject = String(body.subject || "").trim();
    const message = String(body.message || "").trim();

    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { error: "Please fill in your name, email, subject, and message." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (message.length < 10) {
      return NextResponse.json(
        { error: "Please provide a bit more detail in your message (at least 10 characters)." },
        { status: 400 }
      );
    }

    if (!isBrevoConfigured()) {
      return NextResponse.json(
        {
          error:
            "Email support is temporarily unavailable. Please reach us directly on WhatsApp for immediate help.",
        },
        { status: 503 }
      );
    }

    const ticketId = `SUP-${Math.floor(100000 + Math.random() * 900000)}`;
    const settings = await getStoreSettings();

    const result = await sendSupportMessageEmails(
      {
        ticketId,
        name,
        email,
        phone,
        topic,
        orderNumber,
        subject,
        message,
      },
      settings
    );

    if (!result.admin?.sent) {
      return NextResponse.json(
        {
          error:
            "Could not deliver your message right now. Please try again or contact us on WhatsApp.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json(
      {
        ticketId,
        sent: true,
      },
      { status: 201 }
    );
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Failed to submit support message.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
