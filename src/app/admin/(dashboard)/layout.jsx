import React from "react";
import { redirect } from "next/navigation";
import {
  createServerSupabaseClient,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({ children }) {
  let userEmail = null;

  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    // proxy.js already validated auth with getUser(); read local session cookie here
    // to avoid a duplicate network round-trip to Supabase Auth on every admin tab switch.
    const {
      data: { session },
    } = (await supabase?.auth.getSession()) ?? { data: { session: null } };

    if (!session?.user) {
      redirect("/admin/login");
    }
    userEmail = session.user.email ?? null;
  } else {
    redirect("/admin/login");
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#060D1B] text-slate-900 dark:text-white flex flex-col lg:flex-row transition-colors">
      <AdminSidebar userEmail={userEmail} />
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
