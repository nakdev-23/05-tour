"use client";

import * as React from "react";
import { Utensils, BedDouble, ChevronDown, Check } from "lucide-react";
import type { ItineraryDay } from "@/lib/types";
import { cn } from "@/lib/utils";

const MEAL_LABEL: Record<string, string> = {
  breakfast: "เช้า",
  lunch: "กลางวัน",
  dinner: "เย็น",
};

function DayRow({ day, defaultOpen }: { day: ItineraryDay; defaultOpen: boolean }) {
  const [open, setOpen] = React.useState(defaultOpen);
  return (
    <li className="relative pl-12">
      {/* connector */}
      <span
        className="absolute left-[19px] top-10 bottom-0 w-px bg-border-strong last:hidden"
        aria-hidden
      />
      <span className="absolute left-0 top-1 grid size-10 place-items-center rounded-full border border-primary bg-surface text-sm font-semibold text-primary-strong shadow-sm">
        {day.day}
      </span>

      <div className="rounded-xl border border-border bg-surface">
        <button
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="flex w-full cursor-pointer items-center justify-between gap-3 p-4 text-left"
        >
          <span>
            <span className="block text-xs font-medium text-primary">
              วันที่ {day.day}
            </span>
            <span className="mt-0.5 block font-display text-lg font-semibold text-ink">
              {day.title}
            </span>
          </span>
          <ChevronDown
            className={cn(
              "size-5 shrink-0 text-faint transition-transform duration-300",
              open && "rotate-180",
            )}
          />
        </button>

        {open && (
          <div className="border-t border-border px-4 pb-4 pt-3">
            <p className="text-sm leading-relaxed text-ink-soft">{day.summary}</p>
            <ul className="mt-3 space-y-2">
              {day.activities.map((a, i) => (
                <li key={i} className="flex gap-2.5 text-sm text-ink-soft">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span>{a}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-3 text-xs text-muted">
              {day.meals.length > 0 && (
                <span className="inline-flex items-center gap-1.5">
                  <Utensils className="size-3.5 text-primary" />
                  อาหาร: {day.meals.map((m) => MEAL_LABEL[m]).join(" · ")}
                </span>
              )}
              {day.stay && (
                <span className="inline-flex items-center gap-1.5">
                  <BedDouble className="size-3.5 text-primary" />
                  {day.stay}
                </span>
              )}
              {day.meals.length === 0 && !day.stay && (
                <span className="text-faint">เดินทางกลับ / อิสระตามอัธยาศัย</span>
              )}
            </div>
          </div>
        )}
      </div>
    </li>
  );
}

export function ItineraryTimeline({ days }: { days: ItineraryDay[] }) {
  return (
    <ol className="space-y-4">
      {days.map((day, i) => (
        <DayRow key={day.day} day={day} defaultOpen={i === 0} />
      ))}
    </ol>
  );
}
