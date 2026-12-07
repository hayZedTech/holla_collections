"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ExternalLink,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  ShoppingCart,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { createClient, isSupabaseClientConfigured } from "@/lib/supabase/client";
import { confirmAction } from "@/lib/swal";

const SIDEBAR_STORAGE_KEY = "holla_admin_sidebar_collapsed";
const SIDEBAR_EVENT = "holla-admin-sidebar-toggle";

function subscribeSidebar(callback) {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e) => {
    if (!e.key || e.key === SIDEBAR_STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(SIDEBAR_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(SIDEBAR_EVENT, callback);
  };
}

function getSidebarSnapshot() {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function getServerSidebarSnapshot() {
  return false;
}

export function AdminSidebar({ userEmail }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const collapsed = useSyncExternalStore(
    subscribeSidebar,
    getSidebarSnapshot,
    getServerSidebarSnapshot
  );

  function toggleCollapsed() {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, collapsed ? "0" : "1");
      window.dispatchEvent(new Event(SIDEBAR_EVENT));
    } catch {
      // Ignore storage errors
    }
  }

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

  function renderSidebarContent(isCollapsed) {
    return (
      <div className="flex flex-col h-full bg-[#061E4A] dark:bg-[#050C1D] text-white border-r border-white/10">
        {/* Top Header */}
        <div
          className={`border-b border-white/15 transition-all ${
            isCollapsed
              ? "px-3 py-4 flex flex-col items-center gap-3"
              : "px-5 py-5 flex items-start justify-between gap-2"
          }`}
        >
          {isCollapsed ? (
            <>
              <Link
                href="/admin"
                title="Holla Collections Admin"
                className="h-10 w-10 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 flex items-center justify-center font-extrabold text-sm tracking-tight text-white transition-colors"
              >
                HC
              </Link>
              <button
                type="button"
                onClick={toggleCollapsed}
                title="Expand sidebar"
                aria-label="Expand sidebar"
                className="h-9 w-9 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white transition-colors cursor-pointer"
              >
                <PanelLeftOpen className="h-4.5 w-4.5" />
              </button>
            </>
          ) : (
            <>
              <div className="min-w-0">
                <Link href="/admin" onClick={() => setMobileOpen(false)}>
                  <BrandLogo variant="light" compact />
                </Link>
                <p className="text-[11px] uppercase tracking-widest text-sky-200 font-semibold mt-2.5">
                  Admin Dashboard
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <ThemeToggle className="bg-white/10! border-white/20! text-white! hover:bg-white/20!" />
                <button
                  type="button"
                  onClick={toggleCollapsed}
                  title="Collapse sidebar"
                  aria-label="Collapse sidebar"
                  className="hidden lg:inline-flex h-9 w-9 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 items-center justify-center text-white transition-colors cursor-pointer"
                >
                  <PanelLeftClose className="h-4.5 w-4.5" />
                </button>
              </div>
            </>
          )}
        </div>

        {/* Navigation Links */}
        <nav
          className={`flex-1 py-5 space-y-1.5 overflow-y-auto ${
            isCollapsed ? "px-2.5" : "px-4"
          }`}
        >
          {navItems.map((item) => {
            const isActive =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                title={isCollapsed ? item.label : undefined}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center rounded-xl text-sm font-semibold transition-all ${
                  isCollapsed
                    ? "justify-center p-3"
                    : "gap-3 px-4 py-3"
                } ${
                  isActive
                    ? "bg-white text-[#0B3B8C] shadow-sm"
                    : "text-white/95 hover:bg-white/12 hover:text-white"
                }`}
              >
                <item.icon className="h-4.5 w-4.5 shrink-0" />
                {!isCollapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Footer Actions */}
        <div
          className={`border-t border-white/15 space-y-2 ${
            isCollapsed ? "p-2.5 flex flex-col items-center" : "p-4"
          }`}
        >
          {isCollapsed && (
            <ThemeToggle className="bg-white/10! border-white/20! text-white! hover:bg-white/20!" />
          )}

          {!isCollapsed && userEmail && (
            <p className="px-3 text-xs text-white/90 truncate">{userEmail}</p>
          )}

          <Link
            href="/"
            target="_blank"
            title={isCollapsed ? "View Live Store" : undefined}
            className={`flex items-center rounded-xl text-xs font-semibold text-white/95 hover:bg-white/12 transition-colors ${
              isCollapsed ? "justify-center p-2.5 w-full" : "gap-2.5 px-4 py-2.5"
            }`}
          >
            <ExternalLink className="h-4 w-4 shrink-0" />
            {!isCollapsed && <span>View Live Store</span>}
          </Link>

          <button
            type="button"
            onClick={handleSignOut}
            title={isCollapsed ? "Sign Out" : undefined}
            className={`w-full flex items-center rounded-xl text-xs font-semibold text-rose-200 hover:bg-rose-500/25 transition-colors cursor-pointer ${
              isCollapsed ? "justify-center p-2.5" : "gap-2.5 px-4 py-2.5"
            }`}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!isCollapsed && <span>Sign Out</span>}
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <aside
        className={`hidden lg:block shrink-0 sticky top-0 h-screen transition-[width] duration-200 ease-in-out ${
          collapsed ? "w-20" : "w-68"
        }`}
      >
        {renderSidebarContent(collapsed)}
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
            {renderSidebarContent(false)}
          </div>
        </div>
      )}
    </>
  );
}
