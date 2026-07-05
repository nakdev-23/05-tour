"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, Users, Check, Tag, ArrowRight } from "lucide-react";
import { Counter } from "@/components/ui/counter";
import { computePrice } from "@/lib/pricing";
import { groupDiscountRate } from "@/lib/data/constants";
import { formatTHB, formatDateMedium, cn } from "@/lib/utils";
import type { Tour } from "@/lib/types";

export function BookingWidget({ tour }: { tour: Tour }) {
  const router = useRouter();
  const [departureDate, setDepartureDate] = React.useState(
    tour.departureDates[0] ?? "",
  );
  const [travelers, setTravelers] = React.useState(2);
  const [addOnIds, setAddOnIds] = React.useState<string[]>([]);

  const selectedAddOns = tour.addOns.filter((a) => addOnIds.includes(a.id));
  const price = computePrice(tour.price, travelers, selectedAddOns);
  const discountRate = groupDiscountRate(travelers);

  const toggleAddOn = (id: string) =>
    setAddOnIds((ids) =>
      ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id],
    );

  const proceed = () => {
    const params = new URLSearchParams({
      date: departureDate,
      travelers: String(travelers),
    });
    if (addOnIds.length) params.set("addons", addOnIds.join(","));
    router.push(`/booking/${tour.id}?${params}`);
  };

  return (
    <div className="rounded-2xl border border-border bg-surface shadow-card">
      <div className="border-b border-border p-5">
        <div className="flex items-baseline gap-2">
          <span className="tnum font-display text-3xl font-semibold text-ink">
            {formatTHB(tour.price)}
          </span>
          <span className="text-sm text-muted">/ ท่าน</span>
        </div>
        {tour.originalPrice && tour.originalPrice > tour.price && (
          <p className="mt-1 text-sm text-muted">
            <span className="tnum line-through">{formatTHB(tour.originalPrice)}</span>{" "}
            <span className="font-medium text-accent-strong">
              ประหยัด {formatTHB(tour.originalPrice - tour.price)}
            </span>
          </p>
        )}
      </div>

      <div className="space-y-4 p-5">
        {/* Departure date */}
        <div>
          <label
            htmlFor="dep-date"
            className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-ink-soft"
          >
            <CalendarDays className="size-4 text-primary" />
            รอบการเดินทาง
          </label>
          <select
            id="dep-date"
            value={departureDate}
            onChange={(e) => setDepartureDate(e.target.value)}
            className="h-11 w-full cursor-pointer rounded-lg border border-border-strong bg-surface px-3.5 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {tour.departureDates.map((d) => (
              <option key={d} value={d}>
                {formatDateMedium(d)}
              </option>
            ))}
          </select>
        </div>

        {/* Travelers */}
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-sm font-medium text-ink-soft">
            <Users className="size-4 text-primary" />
            จำนวนผู้เดินทาง
          </span>
          <Counter
            value={travelers}
            onChange={setTravelers}
            min={1}
            max={tour.groupSizeMax}
            ariaLabel="จำนวนผู้เดินทาง"
          />
        </div>
        <p className="-mt-2 text-xs text-muted">
          รับได้สูงสุด {tour.groupSizeMax} ท่านต่อรอบ
          {discountRate > 0 && (
            <span className="ml-1 font-medium text-success">
              · ส่วนลดกรุ๊ป {Math.round(discountRate * 100)}%
            </span>
          )}
        </p>

        {/* Add-ons */}
        {tour.addOns.length > 0 && (
          <div className="border-t border-border pt-4">
            <p className="mb-2 flex items-center gap-1.5 text-sm font-medium text-ink-soft">
              <Tag className="size-4 text-primary" />
              บริการเสริม (ต่อท่าน)
            </p>
            <div className="space-y-2">
              {tour.addOns.map((a) => {
                const checked = addOnIds.includes(a.id);
                return (
                  <button
                    key={a.id}
                    onClick={() => toggleAddOn(a.id)}
                    className={cn(
                      "flex w-full cursor-pointer items-start gap-3 rounded-lg border p-3 text-left transition-colors",
                      checked
                        ? "border-primary bg-primary-soft/60"
                        : "border-border hover:bg-surface-2",
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 grid size-5 shrink-0 place-items-center rounded border transition-colors",
                        checked
                          ? "border-primary bg-primary text-on-primary"
                          : "border-border-strong bg-surface",
                      )}
                    >
                      {checked && <Check className="size-3.5" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-ink">{a.label}</span>
                        <span className="tnum shrink-0 text-sm font-semibold text-ink">
                          +{formatTHB(a.price)}
                        </span>
                      </span>
                      <span className="mt-0.5 block text-xs leading-snug text-muted">
                        {a.description}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Price breakdown */}
        <div className="space-y-1.5 border-t border-border pt-4 text-sm">
          <Row
            label={`${formatTHB(tour.price)} × ${travelers} ท่าน`}
            value={formatTHB(price.base)}
          />
          {price.addOnTotal > 0 && (
            <Row label="บริการเสริม" value={formatTHB(price.addOnTotal)} />
          )}
          {price.discount > 0 && (
            <Row
              label="ส่วนลดกรุ๊ป"
              value={`-${formatTHB(price.discount)}`}
              tone="success"
            />
          )}
          <Row label="ภาษีมูลค่าเพิ่ม 7%" value={formatTHB(price.tax)} muted />
          <div className="mt-2 flex items-center justify-between border-t border-border pt-3">
            <span className="font-semibold text-ink">ยอดรวมทั้งหมด</span>
            <span className="tnum font-display text-xl font-semibold text-ink">
              {formatTHB(price.total)}
            </span>
          </div>
        </div>

        <button
          onClick={proceed}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-accent text-sm font-semibold text-on-accent shadow-sm transition-colors hover:bg-accent-strong active:scale-[0.98]"
        >
          จองทริปนี้
          <ArrowRight className="size-4" />
        </button>
        <p className="text-center text-xs text-muted">
          ยังไม่มีการเรียกเก็บเงินในขั้นตอนนี้
        </p>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  tone,
  muted,
}: {
  label: string;
  value: string;
  tone?: "success";
  muted?: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className={muted ? "text-muted" : "text-ink-soft"}>{label}</span>
      <span
        className={cn(
          "tnum font-medium",
          tone === "success" ? "text-success" : "text-ink",
        )}
      >
        {value}
      </span>
    </div>
  );
}
