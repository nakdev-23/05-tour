import * as React from "react";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatCard({
  icon: Icon,
  label,
  value,
  delta,
  tone = "primary",
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  delta?: { value: string; up: boolean };
  tone?: "primary" | "accent" | "success" | "gold";
}) {
  const toneClass = {
    primary: "bg-primary-soft text-primary-strong",
    accent: "bg-accent-soft text-accent-strong",
    success: "bg-success-soft text-success",
    gold: "bg-[color:var(--gold)]/15 text-[color:var(--ink)]",
  }[tone];

  return (
    <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <span className={cn("grid size-10 place-items-center rounded-xl", toneClass)}>
          <Icon className="size-5" />
        </span>
        {delta && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 text-xs font-semibold",
              delta.up ? "text-success" : "text-destructive",
            )}
          >
            {delta.up ? (
              <ArrowUpRight className="size-3.5" />
            ) : (
              <ArrowDownRight className="size-3.5" />
            )}
            {delta.value}
          </span>
        )}
      </div>
      <p className="mt-4 tnum font-display text-2xl font-semibold text-ink">
        {value}
      </p>
      <p className="mt-0.5 text-sm text-muted">{label}</p>
    </div>
  );
}
