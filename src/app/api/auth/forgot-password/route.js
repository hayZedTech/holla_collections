import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/server";
import { getStoreSettings } from "@/lib/data";
import { isBrevoConfigured, sendAdminPasswordResetEmail } from "@/lib/email";

export async function POST(request) {
  try {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid admin email address." },
        { status: 400 }
      );
    }

    if (!isBrevoConfigured()) {
      return NextResponse.json(
        { error: "Email service (Brevo) is not configured on the server." },
        { status: 503 }
      );
    }

    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json(
        { error: "Server auth key (SUPABASE_SERVICE_ROLE_KEY) is not configured." },
        { status: 503 }
      );
    }

    const supabaseAdmin = createAdminSupabaseClient();
    if (!supabaseAdmin) {
      return NextResponse.json(
        { error: "Supabase is not configured." },
        { status: 500 }
      );
    }

    const origin = new URL(request.url).origin;

    const { data, error } = await supabaseAdmin.auth.admin.generateLink({
      type: "recovery",
      email,
    });

    // If email doesn't match a user, return generic success to avoid email enumeration
    if (error || !data?.properties?.hashed_token) {
      if (error) {
        console.warn("[Auth] Recovery link skipped:", error.message);
      }
      return NextResponse.json({ sent: true });
    }

    const tokenHash = data.properties.hashed_token;
    const resetUrl = `${origin}/auth/callback?token_hash=${encodeURIComponent(
      tokenHash
    )}&type=recovery&next=${encodeURIComponent("/admin/reset-password")}`;

    const settings = await getStoreSettings();
    const emailResult = await sendAdminPasswordResetEmail({
      email,
      resetUrl,
      settings,
    });

    if (!emailResult.sent) {
      return NextResponse.json(
        { error: "Could not deliver password reset email via Brevo. Please try again." },
        { status: 502 }
      );
    }

    return NextResponse.json({ sent: true });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to send reset link.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
