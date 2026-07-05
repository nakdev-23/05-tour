"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { MapPin, CalendarDays, Users, Search } from "lucide-react";
import { Counter } from "@/components/ui/counter";
import { toISODate } from "@/lib/utils";

export function SearchBar() {
  const router = useRouter();
  const [destination, setDestination] = React.useState("");
  const [date, setDate] = React.useState("");
  const [travelers, setTravelers] = React.useState(2);
  const [travelersOpen, setTravelersOpen] = React.useState(false);
  const travelersRef = React.useRef<HTMLDivElement>(null);
  const today = toISODate(new Date());

  React.useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (travelersRef.current && !travelersRef.current.contains(e.target as Node))
        setTravelersOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (destination.trim()) params.set("q", destination.trim());
    if (date) params.set("date", date);
    if (travelers) params.set("travelers", String(travelers));
    router.push(`/tours${params.toString() ? `?${params}` : ""}`);
  };

  const fieldClass =
    "flex items-center gap-2.5 rounded-xl border border-border bg-surface px-3.5 py-3 transition-colors focus-within:border-primary";

  return (
    <form
      onSubmit={submit}
      className="rounded-2xl border border-border bg-surface p-2.5 shadow-float"
    >
      <div className="grid gap-2.5 lg:grid-cols-[1.4fr_1fr_1fr_auto]">
        <label className={fieldClass}>
          <MapPin className="size-5 shrink-0 text-primary" aria-hidden />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-[11px] font-medium text-faint">ปลายทาง</span>
            <input
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="เช่น เชียงใหม่, กระบี่, ญี่ปุ่น"
              aria-label="ค้นหาปลายทาง"
              className="w-full bg-transparent text-sm text-ink placeholder:text-faint focus:outline-none"
            />
          </span>
        </label>

        <label className={fieldClass}>
          <CalendarDays className="size-5 shrink-0 text-primary" aria-hidden />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-[11px] font-medium text-faint">วันเดินทาง</span>
            <input
              type="date"
              value={date}
              min={today}
              onChange={(e) => setDate(e.target.value)}
              aria-label="เลือกวันเดินทาง"
              className="w-full bg-transparent text-sm text-ink focus:outline-none [color-scheme:light] dark:[color-scheme:dark]"
            />
          </span>
        </label>

        <div ref={travelersRef} className="relative">
          <button
            type="button"
            onClick={() => setTravelersOpen((o) => !o)}
            className={`${fieldClass} w-full cursor-pointer text-left`}
            aria-haspopup="dialog"
            aria-expanded={travelersOpen}
          >
            <Users className="size-5 shrink-0 text-primary" aria-hidden />
            <span className="flex flex-1 flex-col">
              <span className="text-[11px] font-medium text-faint">ผู้เดินทาง</span>
              <span className="text-sm text-ink">{travelers} ท่าน</span>
            </span>
          </button>
          {travelersOpen && (
            <div className="absolute left-0 top-[calc(100%+0.5rem)] z-30 w-full min-w-56 rounded-xl border border-border bg-surface p-4 shadow-float">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-ink">จำนวนผู้เดินทาง</span>
                <Counter
                  value={travelers}
                  onChange={setTravelers}
                  min={1}
                  max={20}
                  ariaLabel="จำนวนผู้เดินทาง"
                />
              </div>
            </div>
          )}
        </div>

        <button
          type="submit"
          className="inline-flex h-full min-h-13 items-center justify-center gap-2 rounded-xl bg-accent px-6 text-sm font-semibold text-on-accent shadow-sm transition-colors hover:bg-accent-strong active:scale-[0.98]"
        >
          <Search className="size-5" />
          ค้นหาทัวร์
        </button>
      </div>
    </form>
  );
}
