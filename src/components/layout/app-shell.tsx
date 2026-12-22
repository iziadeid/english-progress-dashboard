"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlertCircle,
  BarChart3,
  BookOpen,
  CalendarCheck2,
  ClipboardCheck,
  Database,
  FileText,
  Layers,
  LayoutDashboard,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { useDashboard } from "@/lib/store/dashboard-store";

const NAV_ITEMS = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/progress", label: "Progress", icon: TrendingUp },
  { href: "/assessments", label: "Assessments", icon: ClipboardCheck },
  { href: "/categories", label: "Categories", icon: Layers },
  { href: "/issues", label: "Issues", icon: AlertCircle },
  { href: "/vocabulary", label: "Vocabulary", icon: BookOpen },
  { href: "/practice", label: "Practice Plan", icon: CalendarCheck2 },
  { href: "/reports", label: "Reports", icon: FileText },
  { href: "/settings", label: "Settings", icon: Settings },
];

function isActiveRoute(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function SidebarNav({
  collapsed,
  onNavigate,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <nav aria-label="Main navigation" className="flex flex-col gap-1 px-2 py-3">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = isActiveRoute(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            title={collapsed ? item.label : undefined}
            className={cn(
              "flex items-center gap-3 rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "border-slate-700/70 bg-slate-800/90 text-white shadow-[0_1px_2px_rgba(0,0,0,0.3)]"
                : "border-transparent text-slate-400 hover:bg-slate-800/50 hover:text-slate-100",
              collapsed && "justify-center px-2"
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {!collapsed && <span className="truncate">{item.label}</span>}
          </Link>
        );
      })}
    </nav>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isSupabaseEnabled, state } = useDashboard();
  const pendingReviewCount = state.assessments.filter(
    (a) => a.status === "discrepancy_review"
  ).length;

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* Desktop collapsible sidebar */}
      <aside
        className={cn(
          "hidden md:flex shrink-0 flex-col border-r border-slate-800/80 bg-[#0d1118] transition-[width] duration-200",
          collapsed ? "w-[68px]" : "w-[240px]"
        )}
      >
        <div className="flex h-14 items-center justify-between border-b border-slate-800/80 px-3">
          <Link
            href="/"
            className={cn(
              "flex items-center gap-2.5 overflow-hidden",
              collapsed && "justify-center w-full"
            )}
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-blue-500/30 bg-blue-600/20 text-blue-400">
              <BarChart3 className="h-4 w-4" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-100 leading-tight">
                  English B2 Lab
                </p>
                <p className="truncate text-[11px] text-slate-400">
                  Evidence Dashboard
                </p>
              </div>
            )}
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto">
          <Suspense fallback={<div className="px-3 py-4 text-xs text-slate-500">Loading...</div>}>
            <SidebarNav collapsed={collapsed} />
          </Suspense>
        </div>

        <div className="border-t border-slate-800/80 p-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCollapsed((prev) => !prev)}
            className={cn("w-full", collapsed ? "justify-center px-0" : "justify-start")}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <>
                <PanelLeftClose className="h-4 w-4" />
                <span>Collapse sidebar</span>
              </>
            )}
          </Button>
        </div>
      </aside>

      {/* Mobile navigation drawer */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="p-0">
          <div className="flex h-14 items-center gap-2.5 border-b border-slate-800/80 px-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-500/30 bg-blue-600/20 text-blue-400">
              <BarChart3 className="h-4 w-4" />
            </div>
            <div>
              <SheetTitle className="text-sm font-semibold text-slate-100 leading-tight">
                English B2 Lab
              </SheetTitle>
              <p className="text-[11px] text-slate-400">Evidence Dashboard</p>
            </div>
          </div>
          <Suspense fallback={<div className="px-3 py-4 text-xs text-slate-500">Loading...</div>}>
            <SidebarNav collapsed={false} onNavigate={() => setMobileOpen(false)} />
          </Suspense>
        </SheetContent>
      </Sheet>

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-slate-800/80 bg-[#0d1118]/90 px-4 backdrop-blur-md lg:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-2 min-w-0">
              {isSupabaseEnabled ? (
                <Badge variant="success">
                  <Database className="h-3 w-3" />
                  Supabase Live
                </Badge>
              ) : (
                <Badge variant="info" className="max-w-[260px] truncate">
                  Demo Mode · Historical Example Data
                </Badge>
              )}
              {pendingReviewCount > 0 && (
                <Link href="/assessments" className="hidden sm:inline-flex">
                  <Badge variant="warning">
                    {pendingReviewCount} pending dual-run review
                  </Badge>
                </Link>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button variant="outline" size="sm" asChild>
              <Link href="/assessments">
                <ClipboardCheck className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Assessments</span>
              </Link>
            </Button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1380px] flex-1 px-4 py-6 lg:px-6">
          {children}
        </main>
      </div>
    </div>
  );
}
