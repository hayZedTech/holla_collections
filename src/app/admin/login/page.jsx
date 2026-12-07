"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { createClient, isSupabaseClientConfigured } from "@/lib/supabase/client";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/admin";
  const authError = searchParams.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const configured = isSupabaseClientConfigured();

  async function handleLogin(e) {
    e.preventDefault();
    if (!configured) {
      toast.error(
        "Supabase environment variables are not configured in .env.local yet."
      );
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        toast.error(error.message || "Invalid email or password.");
        return;
      }

      toast.success("Welcome back to Holla Collections Admin!");
      router.push(redirectTo);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Sign-in failed.");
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
              Admin Portal
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-200 mt-1">
              Sign in to manage products, categories, orders &amp; bank details.
            </p>
          </div>
        </div>

        {!configured && (
          <div className="rounded-2xl bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 p-4 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
            <strong>Setup required:</strong> Add{" "}
            <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
            <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to{" "}
            <code className="font-mono">.env.local</code>, then create an admin
            user in your Supabase Auth dashboard.
          </div>
        )}

        {authError === "invalid_or_expired_link" && (
          <div className="rounded-2xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 p-3.5 text-xs text-rose-800 dark:text-rose-200 leading-relaxed">
            Your password reset or confirmation link has expired or already been
            used. Please request a new one below.
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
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

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100">
                Password
              </label>
              <Link
                href="/admin/forgot-password"
                className="text-xs font-semibold text-[#1D63DC] dark:text-sky-300 hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="h-4 w-4 text-slate-400 dark:text-slate-300 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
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

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#0B3B8C] dark:bg-[#1D63DC] hover:bg-[#07265E] dark:hover:bg-[#1552BE] disabled:opacity-60 text-white font-bold text-sm shadow-md shadow-blue-900/15 transition-all cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Signing in...</span>
              </>
            ) : (
              <span>Sign In to Dashboard</span>
            )}
          </button>
        </form>

        <div className="text-center pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-200 hover:text-[#0B3B8C] dark:hover:text-sky-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Holla Collections Store</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={null}>
      <AdminLoginForm />
    </Suspense>
  );
}
