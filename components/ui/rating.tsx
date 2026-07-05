"use client";

import * as React from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function RatingStars({
  value,
  size = 16,
  className,
}: {
  value: number;
  size?: number;
  className?: string;
}) {
  const full = Math.floor(value);
  const hasHalf = value - full >= 0.25 && value - full < 0.75;
  const rounded = value - full >= 0.75 ? full + 1 : full;
  return (
    <span
      className={cn("inline-flex items-center gap-0.5", className)}
      aria-label={`คะแนน ${value.toFixed(1)} จาก 5`}
    >
      {Array.from({ length: 5 }).map((_, i) => {
        const filled = i < rounded || (i === full && hasHalf);
        return (
          <Star
            key={i}
            style={{ width: size, height: size }}
            className={cn(
              filled
                ? "fill-[color:var(--gold)] text-[color:var(--gold)]"
                : "fill-transparent text-border-strong",
            )}
            aria-hidden
          />
        );
      })}
    </span>
  );
}

export function RatingInput({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  const [hover, setHover] = React.useState(0);
  const active = hover || value;
  return (
    <div className="inline-flex items-center gap-1" role="radiogroup" aria-label="ให้คะแนน">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} ดาว`}
          className="cursor-pointer p-0.5 transition-transform hover:scale-110"
          onMouseEnter={() => setHover(n)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(n)}
        >
          <Star
            className={cn(
              "size-7",
              n <= active
                ? "fill-[color:var(--gold)] text-[color:var(--gold)]"
                : "fill-transparent text-border-strong",
            )}
          />
        </button>
      ))}
    </div>
  );
}
