"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, UserRound, ShieldCheck, Check } from "lucide-react";
import { useSession } from "@/lib/store/session";
import { useUI } from "@/lib/store/ui";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils";

const ROLES: { value: Role; label: string; desc: string; icon: React.ReactNode }[] = [
  {
    value: "traveler",
    label: "นักเดินทาง",
    desc: "ค้นหา จอง และดูวอเชอร์",
    icon: <UserRound className="size-4" />,
  },
  {
    value: "admin",
    label: "ผู้ดูแลระบบ",
    desc: "จัดการทัวร์และการจอง",
    icon: <ShieldCheck className="size-4" />,
  },
];

export function RoleSwitch({ compact = false }: { compact?: boolean }) {
  const role = useSession((s) => s.role);
  const setRole = useSession((s) => s.setRole);
  const toast = useUI((s) => s.toast);
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const current = ROLES.find((r) => r.value === role)!;

  const pick = (r: Role) => {
    setRole(r);
    setOpen(false);
    toast({
      tone: "info",
      title: r === "admin" ? "เข้าสู่โหมดผู้ดูแล" : "เข้าสู่โหมดนักเดินทาง",
      description:
        r === "admin"
          ? "คุณสามารถจัดการทัวร์และการจองได้แล้ว"
          : "กลับสู่มุมมองผู้ใช้งานทั่วไป",
    });
    router.push(r === "admin" ? "/admin" : "/");
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className={cn(
          "inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-surface px-2.5 py-2 text-sm font-medium text-ink transition-colors hover:bg-surface-2",
          compact && "px-2",
        )}
      >
        <span className="grid size-6 place-items-center rounded-md bg-primary-soft text-primary-strong">
          {current.icon}
        </span>
        {!compact && <span className="hidden sm:inline">{current.label}</span>}
        <ChevronDown className="size-4 text-faint" />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 top-[calc(100%+0.5rem)] z-50 w-64 overflow-hidden rounded-xl border border-border bg-surface p-1.5 shadow-float"
        >
          <p className="px-3 py-2 text-xs font-medium text-faint">
            สลับบทบาท (จำลอง)
          </p>
          {ROLES.map((r) => {
            const active = r.value === role;
            return (
              <button
                key={r.value}
                role="menuitem"
                onClick={() => pick(r.value)}
                className={cn(
                  "flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-surface-2",
                  active && "bg-surface-2",
                )}
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary-strong">
                  {r.icon}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-ink">
                    {r.label}
                  </span>
                  <span className="block text-xs text-muted">{r.desc}</span>
                </span>
                {active && <Check className="size-4 shrink-0 text-primary" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
