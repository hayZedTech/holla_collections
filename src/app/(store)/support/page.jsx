import React from "react";
import { getStoreSettings } from "@/lib/data";
import { SupportForm } from "@/components/store/SupportForm";

export const revalidate = 60;

export const metadata = {
  title: "Customer Support & Complaints",
  description:
    "Contact Holla Collections support for order issues, delivery updates, complaints, or product questions.",
};

export default async function SupportPage() {
  const settings = await getStoreSettings();
  return <SupportForm settings={settings} />;
}
