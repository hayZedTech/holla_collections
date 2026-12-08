const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";
const DEFAULT_ADMIN_EMAIL = "adebiyiolaidepeter@gmail.com";

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatNairaEmail(amount) {
  const num = Number(amount) || 0;
  return `₦${num.toLocaleString("en-NG", { maximumFractionDigits: 0 })}`;
}

export function isBrevoConfigured() {
  return Boolean(process.env.BREVO_API_KEY);
}

function getSenderConfig(settings) {
  return {
    email: process.env.BREVO_SENDER_EMAIL || DEFAULT_ADMIN_EMAIL,
    name:
      process.env.BREVO_SENDER_NAME ||
      settings?.store_name ||
      "Holla Collections",
  };
}

function getAdminRecipient(settings) {
  return (
    process.env.ADMIN_NOTIFICATION_EMAIL ||
    settings?.contact_email ||
    DEFAULT_ADMIN_EMAIL
  );
}

/**
 * Low-level Brevo transactional email sender.
 * Never throws on unconfigured environments — returns { sent, reason }.
 */
export async function sendBrevoEmail({
  to,
  subject,
  htmlContent,
  replyTo,
  settings,
}) {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) {
    console.warn("[Brevo] BREVO_API_KEY is not set; skipping email:", subject);
    return { sent: false, skipped: true, reason: "missing_api_key" };
  }

  const recipients = (Array.isArray(to) ? to : [to])
    .filter((r) => r && r.email)
    .map((r) => ({ email: String(r.email).trim(), name: r.name || undefined }));

  if (recipients.length === 0) {
    return { sent: false, skipped: true, reason: "no_recipients" };
  }

  const payload = {
    sender: getSenderConfig(settings),
    to: recipients,
    subject,
    htmlContent,
  };

  if (replyTo?.email) {
    payload.replyTo = {
      email: String(replyTo.email).trim(),
      name: replyTo.name || undefined,
    };
  }

  try {
    const res = await fetch(BREVO_API_URL, {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        "api-key": apiKey,
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      console.error("[Brevo] API error:", res.status, errText);
      return { sent: false, skipped: false, reason: `brevo_${res.status}` };
    }

    const data = await res.json().catch(() => ({}));
    return { sent: true, messageId: data.messageId || null };
  } catch (err) {
    console.error("[Brevo] Network error:", err);
    return { sent: false, skipped: false, reason: "network_error" };
  }
}

function wrapEmailLayout({ title, badge, bodyHtml, settings }) {
  const storeName = escapeHtml(settings?.store_name || "Holla Collections");
  const whatsapp = escapeHtml(settings?.whatsapp_number || "07068932999");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f1f5f9;padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#ffffff;border-radius:18px;overflow:hidden;border:1px solid #e2e8f0;">
          <tr>
            <td style="background:linear-gradient(135deg,#061E4A 0%,#0B3B8C 60%,#1D63DC 100%);padding:26px 28px;color:#ffffff;">
              <p style="margin:0;font-size:11px;letter-spacing:1.6px;text-transform:uppercase;color:#bae6fd;font-weight:700;">${escapeHtml(badge || storeName)}</p>
              <h1 style="margin:8px 0 0;font-size:22px;line-height:1.3;font-weight:800;color:#ffffff;">${escapeHtml(title)}</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:26px 28px;font-size:14px;line-height:1.65;color:#334155;">
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="background-color:#f8fafc;padding:18px 28px;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b;">
              <p style="margin:0 0 4px;font-weight:700;color:#0B3B8C;">${storeName}</p>
              <p style="margin:0;">Need quick help? Call or WhatsApp us on <strong>${whatsapp}</strong>.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildItemsTableHtml(items = []) {
  const rows = items
    .map((item) => {
      const variants = [item.selected_size, item.selected_color]
        .filter(Boolean)
        .join(" • ");
      return `<tr>
        <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;">
          <strong style="color:#0f172a;">${escapeHtml(item.product_name)}</strong>
          ${variants ? `<div style="font-size:12px;color:#64748b;">${escapeHtml(variants)}</div>` : ""}
        </td>
        <td align="center" style="padding:10px 8px;border-bottom:1px solid #e2e8f0;color:#334155;">×${Number(item.quantity) || 1}</td>
        <td align="right" style="padding:10px 8px;border-bottom:1px solid #e2e8f0;font-weight:700;color:#0B3B8C;">${formatNairaEmail(item.line_total)}</td>
      </tr>`;
    })
    .join("");

  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;margin:14px 0;font-size:13px;">
    <thead>
      <tr style="background-color:#f8fafc;">
        <th align="left" style="padding:9px 8px;border-bottom:2px solid #cbd5e1;color:#475569;font-size:11px;text-transform:uppercase;">Item</th>
        <th align="center" style="padding:9px 8px;border-bottom:2px solid #cbd5e1;color:#475569;font-size:11px;text-transform:uppercase;">Qty</th>
        <th align="right" style="padding:9px 8px;border-bottom:2px solid #cbd5e1;color:#475569;font-size:11px;text-transform:uppercase;">Amount</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>`;
}

/**
 * 1. Sends BOTH an Admin "New Sale" alert and a Customer Order Confirmation email.
 */
export async function sendNewOrderEmails(order, settings) {
  const storeName = settings?.store_name || "Holla Collections";
  const adminEmail = getAdminRecipient(settings);
  const itemsHtml = buildItemsTableHtml(order.items || []);

  // Admin alert email
  const adminBody = `
    <p style="margin:0 0 12px;">A new order has been placed on <strong>${escapeHtml(storeName)}</strong>!</p>
    <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px 16px;margin-bottom:16px;">
      <p style="margin:0 0 6px;"><strong>Order Number:</strong> ${escapeHtml(order.order_number)}</p>
      <p style="margin:0 0 6px;"><strong>Customer:</strong> ${escapeHtml(order.customer_name)}</p>
      <p style="margin:0 0 6px;"><strong>Phone:</strong> ${escapeHtml(order.customer_phone)}</p>
      ${order.customer_email ? `<p style="margin:0 0 6px;"><strong>Email:</strong> ${escapeHtml(order.customer_email)}</p>` : ""}
      <p style="margin:0 0 6px;"><strong>Delivery:</strong> ${escapeHtml(order.delivery_address)}, ${escapeHtml(order.delivery_state)}</p>
      ${order.notes ? `<p style="margin:0;"><strong>Notes:</strong> ${escapeHtml(order.notes)}</p>` : ""}
    </div>
    ${itemsHtml}
    <p style="text-align:right;font-size:16px;font-weight:800;color:#0B3B8C;margin:12px 0 0;">
      Total: ${formatNairaEmail(order.total)}
    </p>
  `;

  const adminPromise = sendBrevoEmail({
    to: { email: adminEmail, name: `${storeName} Admin` },
    replyTo: order.customer_email
      ? { email: order.customer_email, name: order.customer_name }
      : undefined,
    subject: `New Order ${order.order_number} — ${formatNairaEmail(order.total)} (${order.customer_name})`,
    htmlContent: wrapEmailLayout({
      title: `New Order Received: ${order.order_number}`,
      badge: "New Sale Alert",
      bodyHtml: adminBody,
      settings,
    }),
    settings,
  });

  // Customer confirmation email (only if customer provided an email)
  let customerPromise = Promise.resolve({
    sent: false,
    skipped: true,
    reason: "no_customer_email",
  });

  if (order.customer_email) {
    const bankBlock =
      settings?.bank_name && settings?.account_number
        ? `<div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;padding:14px 16px;margin:16px 0;">
            <p style="margin:0 0 6px;font-weight:700;color:#0B3B8C;">Bank Transfer Details</p>
            <p style="margin:0 0 4px;"><strong>Bank:</strong> ${escapeHtml(settings.bank_name)}</p>
            <p style="margin:0 0 4px;"><strong>Account Name:</strong> ${escapeHtml(settings.account_name || storeName)}</p>
            <p style="margin:0;"><strong>Account Number:</strong> ${escapeHtml(settings.account_number)}</p>
          </div>`
        : "";

    const customerBody = `
      <p style="margin:0 0 12px;">Hi <strong>${escapeHtml(order.customer_name)}</strong>,</p>
      <p style="margin:0 0 12px;">Thank you for shopping with <strong>${escapeHtml(storeName)}</strong>! We have received your order <strong>${escapeHtml(order.order_number)}</strong>.</p>
      ${itemsHtml}
      <p style="text-align:right;font-size:16px;font-weight:800;color:#0B3B8C;margin:12px 0 16px;">
        Order Total: ${formatNairaEmail(order.total)}
      </p>
      ${bankBlock}
      <p style="margin:0;">Once you complete your transfer, please send your receipt on WhatsApp to <strong>${escapeHtml(settings?.whatsapp_number || "07068932999")}</strong> with your order number <strong>${escapeHtml(order.order_number)}</strong>. We'll email you again as soon as your payment is confirmed and when your package is on the way!</p>
    `;

    customerPromise = sendBrevoEmail({
      to: { email: order.customer_email, name: order.customer_name },
      replyTo: { email: adminEmail, name: storeName },
      subject: `Order Confirmed: ${order.order_number} — ${storeName}`,
      htmlContent: wrapEmailLayout({
        title: `Thanks for your order, ${order.customer_name}!`,
        badge: `Order ${order.order_number}`,
        bodyHtml: customerBody,
        settings,
      }),
      settings,
    });
  }

  const [adminResult, customerResult] = await Promise.all([
    adminPromise,
    customerPromise,
  ]);
  return { admin: adminResult, customer: customerResult };
}

const STATUS_EMAIL_COPY = {
  payment_confirmed: {
    badge: "Payment Confirmed",
    subjectPrefix: "Payment Confirmed",
    headline: "Your payment has been confirmed!",
    message:
      "Great news! We have verified your payment and your order is now queued for packing.",
  },
  processing: {
    badge: "Order Processing",
    subjectPrefix: "We're Preparing Your Order",
    headline: "Your order is being packed",
    message:
      "Our team is carefully preparing and packaging your items for dispatch.",
  },
  shipped: {
    badge: "On The Way",
    subjectPrefix: "Your Order Is On The Way!",
    headline: "Your order is on its way to you!",
    message:
      "Your package has been dispatched and is heading to your delivery address. Please keep your phone reachable for the dispatch rider.",
  },
  delivered: {
    badge: "Delivered",
    subjectPrefix: "Order Delivered",
    headline: "Your order has been delivered!",
    message:
      "Your Holla Collections package has been marked as delivered. We hope you love your items! If you have any issue or feedback, just reply to this email.",
  },
  cancelled: {
    badge: "Order Cancelled",
    subjectPrefix: "Order Cancelled",
    headline: "Your order has been cancelled",
    message:
      "Your order status has been updated to Cancelled. If you believe this was a mistake or need assistance, please reply to this email or message us on WhatsApp.",
  },
};

/**
 * 2. Sends a branded status update email to the customer when admin changes order status.
 */
export async function sendOrderStatusEmail(order, status, settings) {
  if (!order?.customer_email) {
    return { sent: false, skipped: true, reason: "no_customer_email" };
  }

  const copy = STATUS_EMAIL_COPY[status];
  if (!copy) {
    return { sent: false, skipped: true, reason: "no_template_for_status" };
  }

  const storeName = settings?.store_name || "Holla Collections";
  const adminEmail = getAdminRecipient(settings);
  const itemsHtml = buildItemsTableHtml(order.items || []);

  const bodyHtml = `
    <p style="margin:0 0 12px;">Hi <strong>${escapeHtml(order.customer_name)}</strong>,</p>
    <p style="margin:0 0 16px;">${escapeHtml(copy.message)}</p>
    <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px 16px;margin-bottom:14px;">
      <p style="margin:0 0 6px;"><strong>Order Number:</strong> ${escapeHtml(order.order_number)}</p>
      <p style="margin:0 0 6px;"><strong>Delivery Address:</strong> ${escapeHtml(order.delivery_address)}, ${escapeHtml(order.delivery_state)}</p>
      <p style="margin:0;"><strong>Order Total:</strong> ${formatNairaEmail(order.total)}</p>
    </div>
    ${itemsHtml}
  `;

  return sendBrevoEmail({
    to: { email: order.customer_email, name: order.customer_name },
    replyTo: { email: adminEmail, name: storeName },
    subject: `${copy.subjectPrefix} — Order ${order.order_number} (${storeName})`,
    htmlContent: wrapEmailLayout({
      title: copy.headline,
      badge: `${copy.badge} • ${order.order_number}`,
      bodyHtml,
      settings,
    }),
    settings,
  });
}

/**
 * 3. Sends Customer Support / Complaint ticket to Admin + auto-reply to Customer.
 */
export async function sendSupportMessageEmails(ticket, settings) {
  const storeName = settings?.store_name || "Holla Collections";
  const adminEmail = getAdminRecipient(settings);

  const adminBody = `
    <p style="margin:0 0 12px;">A customer submitted a support / complaint message on <strong>${escapeHtml(storeName)}</strong>.</p>
    <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px 16px;margin-bottom:16px;">
      <p style="margin:0 0 6px;"><strong>Ticket ID:</strong> ${escapeHtml(ticket.ticketId)}</p>
      <p style="margin:0 0 6px;"><strong>Topic:</strong> ${escapeHtml(ticket.topic)}</p>
      <p style="margin:0 0 6px;"><strong>Customer Name:</strong> ${escapeHtml(ticket.name)}</p>
      <p style="margin:0 0 6px;"><strong>Customer Email:</strong> ${escapeHtml(ticket.email)}</p>
      ${ticket.phone ? `<p style="margin:0 0 6px;"><strong>Phone / WhatsApp:</strong> ${escapeHtml(ticket.phone)}</p>` : ""}
      ${ticket.orderNumber ? `<p style="margin:0;"><strong>Order Number:</strong> ${escapeHtml(ticket.orderNumber)}</p>` : ""}
    </div>
    <p style="margin:0 0 6px;font-weight:700;color:#0f172a;">Subject: ${escapeHtml(ticket.subject)}</p>
    <div style="background:#ffffff;border:1px solid #cbd5e1;border-radius:12px;padding:14px 16px;white-space:pre-line;color:#1e293b;">${escapeHtml(ticket.message)}</div>
    <p style="margin:14px 0 0;font-size:12px;color:#64748b;">Tip: Simply click <strong>Reply</strong> in your inbox to respond directly to ${escapeHtml(ticket.email)}.</p>
  `;

  const customerBody = `
    <p style="margin:0 0 12px;">Hi <strong>${escapeHtml(ticket.name)}</strong>,</p>
    <p style="margin:0 0 14px;">We have received your message and our support team will get back to you shortly.</p>
    <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px 16px;margin-bottom:14px;">
      <p style="margin:0 0 6px;"><strong>Ticket ID:</strong> ${escapeHtml(ticket.ticketId)}</p>
      <p style="margin:0 0 6px;"><strong>Topic:</strong> ${escapeHtml(ticket.topic)}</p>
      ${ticket.orderNumber ? `<p style="margin:0 0 6px;"><strong>Order Number:</strong> ${escapeHtml(ticket.orderNumber)}</p>` : ""}
      <p style="margin:0;"><strong>Subject:</strong> ${escapeHtml(ticket.subject)}</p>
    </div>
    <p style="margin:0;">For urgent order updates, you can also chat with us directly on WhatsApp at <strong>${escapeHtml(settings?.whatsapp_number || "07068932999")}</strong>.</p>
  `;

  const [adminResult, customerResult] = await Promise.all([
    sendBrevoEmail({
      to: { email: adminEmail, name: `${storeName} Support` },
      replyTo: { email: ticket.email, name: ticket.name },
      subject: `[${ticket.ticketId}] ${ticket.topic}: ${ticket.subject}`,
      htmlContent: wrapEmailLayout({
        title: `Customer Support: ${ticket.topic}`,
        badge: `Ticket ${ticket.ticketId}`,
        bodyHtml: adminBody,
        settings,
      }),
      settings,
    }),
    sendBrevoEmail({
      to: { email: ticket.email, name: ticket.name },
      replyTo: { email: adminEmail, name: storeName },
      subject: `We received your message [${ticket.ticketId}] — ${storeName}`,
      htmlContent: wrapEmailLayout({
        title: "We've received your message",
        badge: `Support Ticket ${ticket.ticketId}`,
        bodyHtml: customerBody,
        settings,
      }),
      settings,
    }),
  ]);

  return { admin: adminResult, customer: customerResult };
}

/**
 * 4. Sends a branded Admin Password Reset email via Brevo.
 */
export async function sendAdminPasswordResetEmail({ email, resetUrl, settings }) {
  const storeName = settings?.store_name || "Holla Collections";

  const bodyHtml = `
    <p style="margin:0 0 12px;">Hello,</p>
    <p style="margin:0 0 16px;">We received a request to reset the password for your <strong>${escapeHtml(storeName)} Admin Portal</strong> account (<strong>${escapeHtml(email)}</strong>).</p>
    <div style="text-align:center;margin:22px 0;">
      <a href="${escapeHtml(resetUrl)}" style="display:inline-block;padding:13px 28px;border-radius:999px;background-color:#0B3B8C;color:#ffffff;font-weight:700;font-size:14px;text-decoration:none;">
        Reset Admin Password
      </a>
    </div>
    <p style="margin:0 0 10px;font-size:12px;color:#64748b;">If the button doesn&apos;t work, copy and paste this link into your browser:</p>
    <p style="margin:0 0 16px;font-size:12px;word-break:break-all;color:#1D63DC;">${escapeHtml(resetUrl)}</p>
    <p style="margin:0;font-size:12px;color:#64748b;">If you did not request a password reset, you can safely ignore this email — your password will not change.</p>
  `;

  return sendBrevoEmail({
    to: { email },
    subject: `Reset Your ${storeName} Admin Password`,
    htmlContent: wrapEmailLayout({
      title: "Admin Password Reset",
      badge: "Account Security",
      bodyHtml,
      settings,
    }),
    settings,
  });
}

/**
 * 5. Sends Admin Email Change confirmation link (to new email) and security notice (to current email) via Brevo.
 */
export async function sendAdminEmailChangeEmail({
  currentEmail,
  newEmail,
  confirmUrl,
  settings,
}) {
  const storeName = settings?.store_name || "Holla Collections";

  const confirmBody = `
    <p style="margin:0 0 12px;">Hello,</p>
    <p style="margin:0 0 16px;">A request was made to change your <strong>${escapeHtml(storeName)} Admin Portal</strong> login email to <strong>${escapeHtml(newEmail)}</strong>.</p>
    <div style="text-align:center;margin:22px 0;">
      <a href="${escapeHtml(confirmUrl)}" style="display:inline-block;padding:13px 28px;border-radius:999px;background-color:#0B3B8C;color:#ffffff;font-weight:700;font-size:14px;text-decoration:none;">
        Confirm New Admin Email
      </a>
    </div>
    <p style="margin:0 0 10px;font-size:12px;color:#64748b;">If the button doesn&apos;t work, copy and paste this link into your browser:</p>
    <p style="margin:0 0 16px;font-size:12px;word-break:break-all;color:#1D63DC;">${escapeHtml(confirmUrl)}</p>
    <p style="margin:0;font-size:12px;color:#64748b;">If you did not request this change, ignore this email.</p>
  `;

  const confirmPromise = sendBrevoEmail({
    to: { email: newEmail },
    subject: `Confirm Your New ${storeName} Admin Email`,
    htmlContent: wrapEmailLayout({
      title: "Confirm Admin Email Change",
      badge: "Account Security",
      bodyHtml: confirmBody,
      settings,
    }),
    settings,
  });

  const noticePromise = currentEmail
    ? sendBrevoEmail({
        to: { email: currentEmail },
        subject: `Security Notice: Admin Email Change Requested (${storeName})`,
        htmlContent: wrapEmailLayout({
          title: "Email Change Requested",
          badge: "Security Alert",
          bodyHtml: `<p style="margin:0 0 12px;">A request was made to switch your <strong>${escapeHtml(storeName)}</strong> admin login email from <strong>${escapeHtml(currentEmail)}</strong> to <strong>${escapeHtml(newEmail)}</strong>.</p><p style="margin:0;">If this was you, check <strong>${escapeHtml(newEmail)}</strong> and click the confirmation button. If this was not you, sign in immediately and change your admin password.</p>`,
          settings,
        }),
        settings,
      })
    : Promise.resolve({ sent: false, skipped: true });

  const [confirmResult, noticeResult] = await Promise.all([
    confirmPromise,
    noticePromise,
  ]);
  return { confirm: confirmResult, notice: noticeResult };
}
