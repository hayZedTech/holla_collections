import React from "react";
import { getCategories, getStoreSettings } from "@/lib/data";
import {
  createServerSupabaseClient,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import { SettingsForm } from "@/components/admin/SettingsForm";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const [settings, categories] = await Promise.all([
    getStoreSettings(),
    getCategories(),
  ]);

  let currentUserEmail = "";
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    const {
      data: { session },
    } = (await supabase?.auth.getSession()) ?? { data: { session: null } };
    currentUserEmail = session?.user?.email ?? "";
  }

  return (
    <SettingsForm
      initialSettings={settings}
      categories={categories}
      currentUserEmail={currentUserEmail}
    />
  );
}
