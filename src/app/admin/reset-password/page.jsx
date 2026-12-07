"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
} from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  createClient,
  isSupabaseClientConfigured,
} from "@/lib/supabase/client";

export default function AdminResetPasswordPage() {
  const router = useRouter();
  const configured = isSupabaseClientConfigured();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [checkingSession, setCheckingSession] = useState(configured);
  const [hasSession, setHasSession] = useState(false);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!configured) {
      return;
    }

    const supabase = createClient();
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      if (data?.session) {
        setHasSession(true);
      }
      setCheckingSession(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (
        event === "PASSWORD_RECOVERY" ||
        event === "SIGNED_IN" ||
        session
      ) {
        setHasSession(true);
        setCheckingSession(false);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [configured]);

  async function handleUpdatePassword(e) {
    e.preventDefault();
    if (password.length < 8) {
      toast.error("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        toast.error(error.message || "Could not update password.");
        return;
      }

      setDone(true);
      toast.success("Password updated! Redirecting to dashboard...");
      setTimeout(() => {
        router.push("/admin");
        router.refresh();
      }, 1400);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update password."
      );
    } finally {
      setSaving(false);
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
              Set New Password
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-200 mt-1">
              Choose a strong new password for your Holla Collections admin
              account.
            </p>
          </div>
        </div>

        {checkingSession ? (
          <div className="py-10 flex flex-col items-center justify-center gap-3 text-slate-500 dark:text-slate-300">
            <Loader2 className="h-6 w-6 animate-spin text-[#1D63DC]" />
            <p className="text-xs font-semibold">Verifying reset link...</p>
          </div>
        ) : done ? (
          <div className="py-6 text-center space-y-3">
            <div className="mx-auto h-14 w-14 rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Password Updated!
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-200">
              Taking you to your admin dashboard now...
            </p>
          </div>
        ) : !hasSession ? (
          <div className="space-y-4 text-center">
            <div className="rounded-2xl bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 p-4 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
              This password reset link is invalid or has expired. Please request
              a new reset link.
            </div>
            <Link
              href="/admin/forgot-password"
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#0B3B8C] dark:bg-[#1D63DC] hover:bg-[#07265E] text-white font-bold text-sm transition-colors"
            >
              <KeyRound className="h-4 w-4" />
              <span>Request New Reset Link</span>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleUpdatePassword} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                New Password
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-slate-400 dark:text-slate-300 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className="w-full pl-10 pr-11 py-3 rounded-xl bg-white dark:bg-[#0A1324] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D63DC]/35 focus:border-[#1D63DC]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                Confirm New Password
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-slate-400 dark:text-slate-300 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat new password"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white dark:bg-[#0A1324] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D63DC]/35 focus:border-[#1D63DC]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#0B3B8C] dark:bg-[#1D63DC] hover:bg-[#07265E] dark:hover:bg-[#1552BE] disabled:opacity-60 text-white font-bold text-sm shadow-md shadow-blue-900/15 transition-all cursor-pointer"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Updating Password...</span>
                </>
              ) : (
                <span>Save New Password</span>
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
