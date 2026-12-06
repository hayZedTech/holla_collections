import React from "react";
import { getCategories } from "@/lib/data";
import { CategoryManager } from "@/components/admin/CategoryManager";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const categories = await getCategories();
  return <CategoryManager initialCategories={categories} />;
}
