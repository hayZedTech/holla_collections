import { NextResponse } from "next/server";
import {
  createAdminSupabaseClient,
  requireAdminUser,
} from "@/lib/supabase/server";
import { getStoreSettings } from "@/lib/data";
import { isBrevoConfigured, sendAdminEmailChangeEmail } from "@/lib/email";

export async function POST(request) {
  const { user, error: authError } = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error: authError }, { status: 401 });
  }

  try {
    const body = await request.json();
    const newEmail = String(body.new_email || "").trim().toLowerCase();

    if (!newEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
      return NextResponse.json(
        { error: "Please enter a valid new email address." },
        { status: 400 }
      );
    }

    if (user.email && newEmail === user.email.trim().toLowerCase()) {
      return NextResponse.json(
        { error: "That is already your current admin email." },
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
    const origin = new URL(request.url).origin;

    const { data, error } = await supabaseAdmin.auth.admin.generateLink({
      type: "email_change_new",
      email: user.email,
      newEmail,
    });

    if (error || !data?.properties?.hashed_token) {
      return NextResponse.json(
        { error: error?.message || "Could not generate email confirmation link." },
        { status: 400 }
      );
    }

    const tokenHash = data.properties.hashed_token;
    const confirmUrl = `${origin}/auth/callback?token_hash=${encodeURIComponent(
      tokenHash
    )}&type=email_change&next=${encodeURIComponent("/admin/settings")}`;

    const settings = await getStoreSettings();
    const result = await sendAdminEmailChangeEmail({
      currentEmail: user.email,
      newEmail,
      confirmUrl,
      settings,
    });

    if (!result.confirm?.sent) {
      return NextResponse.json(
        { error: "Could not deliver confirmation email via Brevo. Please try again." },
        { status: 502 }
      );
    }

    return NextResponse.json({ sent: true, newEmail });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to request email change.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
