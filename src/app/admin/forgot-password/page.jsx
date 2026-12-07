"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Loader2, Mail } from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  createClient,
  isSupabaseClientConfigured,
} from "@/lib/supabase/client";

export default function AdminForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const configured = isSupabaseClientConfigured();

  async function handleSendReset(e) {
    e.preventDefault();
    if (!configured) {
      toast.error("Supabase is not configured.");
      return;
    }

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      toast.error("Please enter your admin email address.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const redirectTo = `${window.location.origin}/auth/callback?next=/admin/reset-password`;
      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo,
      });

      if (error) {
        toast.error(error.message || "Could not send reset link.");
        return;
      }

      setSent(true);
      toast.success("Password reset link sent! Check your inbox.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to send reset email."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#061E4A] via-[#0B3B8C] to-[#1D63DC] dark:from-[#040B18] dark:via-[#07193C] dark:to-[#0C2B68] flex flex-col items-center justify-center p-4 relative">
      <div className="absolute top-5 right-5">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-md bg-white dark:bg-[#0F1C34] border border-transparent dark:border-slate-800 rounded-3xl shadow-2xl p-8 sm:p-10 space-y-6">
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <BrandLogo />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Reset Admin Password
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-200 mt-1">
              Enter your admin email and we&apos;ll send you a secure link to
              choose a new password.
            </p>
          </div>
        </div>

        {sent ? (
          <div className="space-y-4 text-center">
            <div className="mx-auto h-14 w-14 rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Check Your Email
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-200 leading-relaxed">
                If an admin account exists for{" "}
                <strong className="text-slate-900 dark:text-white">
                  {email.trim()}
                </strong>
                , we&apos;ve sent a password reset link. Check your inbox and
                spam folder.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSent(false)}
              className="w-full px-5 py-2.5 rounded-full border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Send to a different email or resend
            </button>
          </div>
        ) : (
          <form onSubmit={handleSendReset} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                Admin Email
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-slate-400 dark:text-slate-300 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@hollacollections.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white dark:bg-[#0A1324] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D63DC]/35 focus:border-[#1D63DC]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#0B3B8C] dark:bg-[#1D63DC] hover:bg-[#07265E] dark:hover:bg-[#1552BE] disabled:opacity-60 text-white font-bold text-sm shadow-md shadow-blue-900/15 transition-all cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Sending Reset Link...</span>
                </>
              ) : (
                <span>Send Password Reset Link</span>
              )}
            </button>
          </form>
        )}

        <div className="text-center pt-2">
          <Link
            href="/admin/login"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-200 hover:text-[#0B3B8C] dark:hover:text-sky-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Admin Sign In</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
