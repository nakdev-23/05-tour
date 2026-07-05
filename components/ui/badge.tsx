import * as React from "react";
import { cn } from "@/lib/utils";

type Tone = "primary" | "accent" | "success" | "warning" | "muted" | "danger" | "gold";

const tones: Record<Tone, string> = {
  primary: "bg-primary-soft text-primary-strong",
  accent: "bg-accent-soft text-accent-strong",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-[color:var(--warning)]",
  muted: "bg-surface-3 text-muted",
  danger: "bg-destructive-soft text-destructive",
  gold: "bg-[color:var(--gold)]/15 text-[color:var(--ink)]",
};

export function Badge({
  tone = "muted",
  className,
  children,
}: {
  tone?: Tone;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold leading-none",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
