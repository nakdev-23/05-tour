"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Map,
  Ticket,
  ArrowLeft,
  ShieldAlert,
  Menu,
  X,
} from "lucide-react";
import { Brand } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { RoleSwitch } from "@/components/role-switch";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/store/session";
import { useHydrated } from "@/lib/use-hydrated";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "ภาพรวม", icon: LayoutDashboard, exact: true },
  { href: "/admin/tours", label: "จัดการทัวร์", icon: Map },
  { href: "/admin/bookings", label: "จัดการการจอง", icon: Ticket },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const role = useSession((s) => s.role);
  const setRole = useSession((s) => s.setRole);
  const hydrated = useHydrated();
  const [mobileNav, setMobileNav] = React.useState(false);

  React.useEffect(() => setMobileNav(false), [pathname]);

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  if (hydrated && role !== "admin") {
    return (
      <div className="grid min-h-screen place-items-center bg-bg px-4">
        <div className="max-w-md rounded-2xl border border-border bg-surface p-8 text-center shadow-card">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-warning-soft text-[color:var(--warning)]">
            <ShieldAlert className="size-7" />
          </span>
          <h1 className="mt-4 font-display text-2xl font-semibold text-ink">
            ต้องเป็นผู้ดูแลระบบ
          </h1>
          <p className="mt-2 text-sm text-muted">
            ส่วนนี้สำหรับผู้ดูแลระบบเท่านั้น สลับบทบาทเป็นผู้ดูแลเพื่อเข้าจัดการทัวร์และการจอง
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Button onClick={() => setRole("admin")}>
              <ShieldAlert className="size-4" />
              สลับเป็นผู้ดูแล
            </Button>
            <Link href="/">
              <Button variant="outline" className="w-full sm:w-auto">
                กลับหน้าแรก
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const NavLinks = () => (
    <nav className="flex flex-col gap-1" aria-label="เมนูผู้ดูแล">
      {NAV.map((item) => {
        const active = isActive(item.href, item.exact);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-primary text-on-primary shadow-sm"
                : "text-ink-soft hover:bg-surface-2",
            )}
          >
            <item.icon className="size-[18px]" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-bg lg:grid lg:grid-cols-[264px_1fr]">
      {/* Sidebar (desktop) */}
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-border bg-surface lg:flex">
        <div className="flex h-16 items-center border-b border-border px-5">
          <Brand href="/admin" />
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          <p className="px-3 pb-2 text-xs font-medium uppercase tracking-wider text-faint">
            เมนู
          </p>
          <NavLinks />
        </div>
        <div className="border-t border-border p-4">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-surface-2 hover:text-ink"
          >
            <ArrowLeft className="size-4" />
            กลับสู่หน้าเว็บไซต์
          </Link>
        </div>
      </aside>

      {/* Main */}
      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-[color:var(--surface)]/90 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileNav(true)}
              className="grid size-10 cursor-pointer place-items-center rounded-lg border border-border bg-surface text-ink lg:hidden"
              aria-label="เปิดเมนู"
            >
              <Menu className="size-5" />
            </button>
            <div className="lg:hidden">
              <Brand href="/admin" />
            </div>
            <h1 className="hidden font-display text-lg font-semibold text-ink lg:block">
              แผงควบคุมผู้ดูแล
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <RoleSwitch />
          </div>
        </header>

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>

      {/* Mobile nav drawer */}
      {mobileNav && (
        <div className="fixed inset-0 z-[90] lg:hidden">
          <div
            className="absolute inset-0 bg-[oklch(0.2_0.04_235/0.5)] backdrop-blur-sm"
            onClick={() => setMobileNav(false)}
          />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[80%] bg-surface p-4 shadow-float">
            <div className="mb-4 flex items-center justify-between">
              <Brand href="/admin" />
              <button
                onClick={() => setMobileNav(false)}
                className="grid size-9 cursor-pointer place-items-center rounded-lg text-muted hover:bg-surface-2"
                aria-label="ปิดเมนู"
              >
                <X className="size-5" />
              </button>
            </div>
            <NavLinks />
            <Link
              href="/"
              className="mt-4 flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-muted hover:bg-surface-2"
            >
              <ArrowLeft className="size-4" />
              กลับสู่หน้าเว็บไซต์
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
