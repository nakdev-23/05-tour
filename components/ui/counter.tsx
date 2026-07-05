"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export function Counter({
  value,
  onChange,
  min = 0,
  max = 99,
  label,
  ariaLabel,
  className,
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  label?: string;
  ariaLabel?: string;
  className?: string;
}) {
  const set = (v: number) => onChange(Math.min(max, Math.max(min, v)));
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-lg border border-border-strong bg-surface",
        className,
      )}
    >
      <button
        type="button"
        onClick={() => set(value - 1)}
        disabled={value <= min}
        aria-label={`ลด${label ?? ariaLabel ?? ""}`}
        className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-l-lg text-ink transition-colors hover:bg-surface-2 disabled:opacity-40 disabled:pointer-events-none"
      >
        <Minus className="size-4" />
      </button>
      <span
        className="tnum w-10 text-center text-sm font-semibold text-ink"
        aria-live="polite"
        aria-label={ariaLabel}
      >
        {value}
      </span>
      <button
        type="button"
        onClick={() => set(value + 1)}
        disabled={value >= max}
        aria-label={`เพิ่ม${label ?? ariaLabel ?? ""}`}
        className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-r-lg text-ink transition-colors hover:bg-surface-2 disabled:opacity-40 disabled:pointer-events-none"
      >
        <Plus className="size-4" />
      </button>
    </div>
  );
}
