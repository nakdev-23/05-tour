"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, Ticket } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Brand } from "@/components/brand";
import { RoleSwitch } from "@/components/role-switch";
import { ThemeToggle } from "@/components/theme-toggle";
import { useSession } from "@/lib/store/session";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "หน้าแรก" },
  { href: "/tours", label: "ทัวร์ทั้งหมด" },
  { href: "/bookings", label: "การจองของฉัน" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const role = useSession((s) => s.role);
  const [scrolled, setScrolled] = React.useState(false);
  const [menuOpen, setMenuOpen] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => setMenuOpen(false), [pathname]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b transition-colors duration-300",
        scrolled
          ? "border-border bg-[color:var(--surface)]/85 backdrop-blur-md"
          : "border-transparent bg-transparent",
      )}
    >
      <Container className="flex h-16 items-center justify-between gap-4">
        <Brand />

        <nav className="hidden items-center gap-1 md:flex" aria-label="เมนูหลัก">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={cn(
                "relative rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
                isActive(item.href)
                  ? "text-ink"
                  : "text-muted hover:text-ink",
              )}
            >
              {item.label}
              {isActive(item.href) && (
                <motion.span
                  layoutId="nav-underline"
                  className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-accent"
                />
              )}
            </Link>
          ))}
          {role === "admin" && (
            <Link
              href="/admin"
              aria-current={isActive("/admin") ? "page" : undefined}
              className={cn(
                "rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
                isActive("/admin") ? "text-ink" : "text-muted hover:text-ink",
              )}
            >
              แผงผู้ดูแล
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle className="hidden sm:grid" />
          <RoleSwitch />
          <Link
            href="/tours"
            className="hidden h-9 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-on-primary shadow-sm transition-colors hover:bg-primary-strong lg:inline-flex"
          >
            <Ticket className="size-4" />
            จองทัวร์
          </Link>
          <button
            className="grid size-10 cursor-pointer place-items-center rounded-lg border border-border bg-surface text-ink md:hidden"
            aria-label="เปิดเมนู"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </Container>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-border bg-surface md:hidden"
          >
            <Container className="flex flex-col gap-1 py-3">
              {[...NAV, ...(role === "admin" ? [{ href: "/admin", label: "แผงผู้ดูแล" }] : [])].map(
                (item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "rounded-lg px-3 py-3 text-sm font-medium transition-colors",
                      isActive(item.href)
                        ? "bg-surface-2 text-ink"
                        : "text-muted hover:bg-surface-2 hover:text-ink",
                    )}
                  >
                    {item.label}
                  </Link>
                ),
              )}
              <div className="flex items-center justify-between px-3 pt-2">
                <span className="text-sm text-muted">โหมดสี</span>
                <ThemeToggle />
              </div>
            </Container>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
