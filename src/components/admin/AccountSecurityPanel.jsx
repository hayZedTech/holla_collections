"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Send,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import {
  createClient,
  isSupabaseClientConfigured,
} from "@/lib/supabase/client";
import { confirmAction } from "@/lib/swal";

export function AccountSecurityPanel({ currentUserEmail }) {
  const [newEmail, setNewEmail] = useState("");
  const [emailSaving, setEmailSaving] = useState(false);
  const [emailPendingNotice, setEmailPendingNotice] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);

  const [sendingReset, setSendingReset] = useState(false);

  const inputClass =
    "w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#0A1324] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D63DC]/35 focus:border-[#1D63DC]";

  async function handleChangeEmail(e) {
    e.preventDefault();
    if (!isSupabaseClientConfigured()) {
      toast.error("Supabase Auth is not configured.");
      return;
    }

    const cleanEmail = newEmail.trim().toLowerCase();
    if (!cleanEmail) {
      toast.error("Please enter a new email address.");
      return;
    }
    if (
      currentUserEmail &&
      cleanEmail === currentUserEmail.trim().toLowerCase()
    ) {
      toast.error("That is already your current admin email.");
      return;
    }

    const confirmed = await confirmAction({
      title: "Change Admin Email?",
      text: `We will send a confirmation link to ${cleanEmail} (and your current email if required) before switching your login email.`,
      confirmText: "Yes, send confirmation",
      icon: "question",
      isDanger: false,
    });
    if (!confirmed) return;

    setEmailSaving(true);
    try {
      const supabase = createClient();
      const emailRedirectTo = `${window.location.origin}/auth/callback?next=/admin/settings`;
      const { error } = await supabase.auth.updateUser(
        { email: cleanEmail },
        { emailRedirectTo }
      );

      if (error) {
        toast.error(error.message || "Could not update admin email.");
        return;
      }

      setEmailPendingNotice(cleanEmail);
      setNewEmail("");
      toast.success(
        "Confirmation email sent! Click the link in your inbox to finish changing your email."
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update email."
      );
    } finally {
      setEmailSaving(false);
    }
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    if (!isSupabaseClientConfigured()) {
      toast.error("Supabase Auth is not configured.");
      return;
    }

    if (!currentPassword) {
      toast.error("Please enter your current password.");
      return;
    }
    if (newPassword.length < 8) {
      toast.error("New password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }
    if (newPassword === currentPassword) {
      toast.error("New password must be different from your current password.");
      return;
    }

    setPasswordSaving(true);
    try {
      const supabase = createClient();

      // Verify current password first for security
      if (currentUserEmail) {
        const { error: verifyErr } = await supabase.auth.signInWithPassword({
          email: currentUserEmail,
          password: currentPassword,
        });
        if (verifyErr) {
          toast.error("Current password is incorrect.");
          return;
        }
      }

      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        toast.error(error.message || "Could not update password.");
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success("Admin password updated successfully!");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update password."
      );
    } finally {
      setPasswordSaving(false);
    }
  }

  async function handleSendResetEmail() {
    if (!isSupabaseClientConfigured() || !currentUserEmail) {
      toast.error("Could not determine your current admin email.");
      return;
    }

    const confirmed = await confirmAction({
      title: "Send Password Reset Email?",
      text: `A secure password reset link will be emailed to ${currentUserEmail}.`,
      confirmText: "Yes, send link",
      icon: "question",
      isDanger: false,
    });
    if (!confirmed) return;

    setSendingReset(true);
    try {
      const supabase = createClient();
      const redirectTo = `${window.location.origin}/auth/callback?next=/admin/reset-password`;
      const { error } = await supabase.auth.resetPasswordForEmail(
        currentUserEmail,
        { redirectTo }
      );
      if (error) {
        toast.error(error.message || "Could not send reset email.");
        return;
      }
      toast.success(`Password reset link sent to ${currentUserEmail}`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to send reset email."
      );
    } finally {
      setSendingReset(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Change Admin Email */}
      <form
        onSubmit={handleChangeEmail}
        className="bg-white dark:bg-[#0F1C34] rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-4"
      >
        <div className="flex items-start gap-3">
          <div className="h-10 w-10 rounded-xl bg-[#EFF6FF] dark:bg-[#1D63DC]/20 text-[#0B3B8C] dark:text-sky-300 flex items-center justify-center shrink-0">
            <Mail className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Admin Login Email
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-200 mt-0.5">
              Update the email address you use to sign in to the Admin Portal.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300 mb-1.5">
              Current Email
            </label>
            <input
              type="email"
              readOnly
              value={currentUserEmail || ""}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-sm cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300 mb-1.5">
              New Email Address
            </label>
            <input
              type="email"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="new-admin@example.com"
              className={inputClass}
            />
          </div>
        </div>

        {emailPendingNotice && (
          <div className="rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 p-3.5 flex items-start gap-2.5 text-xs text-emerald-900 dark:text-emerald-200">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <p>
              Confirmation link sent for <strong>{emailPendingNotice}</strong>.
              Please open the confirmation email to finalize the change.
            </p>
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={emailSaving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B3B8C] dark:bg-[#1D63DC] hover:bg-[#07265E] disabled:opacity-60 text-white text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer"
          >
            {emailSaving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Mail className="h-4 w-4" />
            )}
            <span>Update Login Email</span>
          </button>
        </div>
      </form>

      {/* Change Admin Password */}
      <form
        onSubmit={handleChangePassword}
        className="bg-white dark:bg-[#0F1C34] rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Change Password
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-200 mt-0.5">
                Verify your current password, then choose a new password (min. 8
                characters).
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowPasswords((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer shrink-0"
          >
            {showPasswords ? (
              <>
                <EyeOff className="h-3.5 w-3.5" />
                <span>Hide</span>
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" />
                <span>Show</span>
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300 mb-1.5">
              Current Password
            </label>
            <input
              type={showPasswords ? "text" : "password"}
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Current password"
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300 mb-1.5">
              New Password
            </label>
            <input
              type={showPasswords ? "text" : "password"}
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Min. 8 characters"
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300 mb-1.5">
              Confirm New Password
            </label>
            <input
              type={showPasswords ? "text" : "password"}
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repeat new password"
              className={inputClass}
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={passwordSaving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer"
          >
            {passwordSaving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ShieldCheck className="h-4 w-4" />
            )}
            <span>Update Password</span>
          </button>
        </div>
      </form>

      {/* Email Reset Link Shortcut */}
      <div className="bg-white dark:bg-[#0F1C34] rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="h-10 w-10 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Reset Password via Email
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-200 mt-0.5">
              Prefer resetting by email? Send a one-time reset link directly to{" "}
              <span className="font-semibold text-slate-900 dark:text-white">
                {currentUserEmail || "your admin email"}
              </span>
              .
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSendResetEmail}
          disabled={sendingReset || !currentUserEmail}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-white text-xs sm:text-sm font-bold transition-colors disabled:opacity-50 cursor-pointer shrink-0"
        >
          {sendingReset ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
          <span>Send Reset Link</span>
        </button>
      </div>
    </div>
  );
}
