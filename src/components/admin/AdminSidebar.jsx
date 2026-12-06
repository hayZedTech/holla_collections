"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ExternalLink,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShoppingCart,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { createClient, isSupabaseClientConfigured } from "@/lib/supabase/client";
import { confirmAction } from "@/lib/swal";

export function AdminSidebar({ userEmail }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Keep Supabase session JWT refreshed silently while the admin dashboard stays open
  useEffect(() => {
    if (!isSupabaseClientConfigured()) return;
    const supabase = createClient();
    supabase.auth.startAutoRefresh();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        router.push("/admin/login");
      }
    });
    return () => {
      supabase.auth.stopAutoRefresh();
      subscription.unsubscribe();
    };
  }, [router]);

  const navItems = [
    { href: "/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/admin/products", label: "Products", icon: Package },
    { href: "/admin/categories", label: "Categories", icon: FolderKanban },
    { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
    { href: "/admin/settings", label: "Storefront & Settings", icon: Settings },
  ];

  async function handleSignOut() {
    const confirmed = await confirmAction({
      title: "Sign out of Admin?",
      text: "You will need to sign in again to manage products and orders.",
      confirmText: "Yes, sign out",
      icon: "question",
      isDanger: false,
    });
    if (!confirmed) return;

    if (isSupabaseClientConfigured()) {
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    toast.success("Signed out");
    router.push("/admin/login");
    router.refresh();
  }

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#061E4A] dark:bg-[#050C1D] text-white border-r border-white/10">
      <div className="px-6 py-6 border-b border-white/15 flex items-center justify-between gap-2">
        <div>
          <Link href="/admin" onClick={() => setMobileOpen(false)}>
            <BrandLogo variant="light" compact />
          </Link>
          <p className="text-[11px] uppercase tracking-widest text-sky-200 font-semibold mt-3">
            Admin Dashboard
          </p>
        </div>
        <ThemeToggle className="bg-white/10! border-white/20! text-white! hover:bg-white/20!" />
      </div>

      <nav className="flex-1 px-4 py-5 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => {
          const isActive =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                isActive
                  ? "bg-white text-[#0B3B8C] shadow-sm"
                  : "text-white/95 hover:bg-white/12 hover:text-white"
              }`}
            >
              <item.icon className="h-4.5 w-4.5 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/15 space-y-2">
        {userEmail && (
          <p className="px-3 text-xs text-white/90 truncate">{userEmail}</p>
        )}
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-white/95 hover:bg-white/12 transition-colors"
        >
          <ExternalLink className="h-4 w-4" />
          <span>View Live Store</span>
        </Link>
        <button
          type="button"
          onClick={handleSignOut}
          className="w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-rose-200 hover:bg-rose-500/25 transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-68 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      <div className="lg:hidden sticky top-0 z-30 bg-[#061E4A] dark:bg-[#050C1D] text-white px-3 py-2.5 flex items-center justify-between gap-2 shadow-sm border-b border-white/10">
        <Link href="/admin" className="shrink-0">
          <BrandLogo variant="light" compact />
        </Link>
        <div className="flex items-center gap-1.5 shrink-0">
          <ThemeToggle className="bg-white/10! border-white/20! text-white!" />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="h-9 w-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
            aria-label="Toggle admin navigation"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-50">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
