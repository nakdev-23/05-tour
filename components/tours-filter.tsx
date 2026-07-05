"use client";

import { Star, RotateCcw } from "lucide-react";
import { CategoryIcon } from "@/components/category-icon";
import {
  CATEGORY_META,
  REGION_META,
  DURATION_BUCKETS,
  PRICE_BUCKETS,
} from "@/lib/data/constants";
import type { Category, Region } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface FilterState {
  categories: Category[];
  regions: Region[];
  durations: string[];
  prices: string[];
  minRating: number;
}

export const emptyFilters: FilterState = {
  categories: [],
  regions: [],
  durations: [],
  prices: [],
  minRating: 0,
};

function toggle<T>(arr: T[], val: T): T[] {
  return arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val];
}

function Check({ checked }: { checked: boolean }) {
  return (
    <span
      className={cn(
        "grid size-4.5 shrink-0 place-items-center rounded border transition-colors",
        checked
          ? "border-primary bg-primary text-on-primary"
          : "border-border-strong bg-surface",
      )}
      style={{ width: "1.125rem", height: "1.125rem" }}
    >
      {checked && (
        <svg viewBox="0 0 12 12" className="size-3" fill="none">
          <path
            d="M2.5 6.2 4.7 8.4 9.5 3.6"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </span>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-border py-5 first:pt-0 last:border-0">
      <h3 className="mb-3 text-sm font-semibold text-ink">{title}</h3>
      {children}
    </div>
  );
}

export function ToursFilter({
  value,
  onChange,
}: {
  value: FilterState;
  onChange: (next: FilterState) => void;
}) {
  const set = (patch: Partial<FilterState>) => onChange({ ...value, ...patch });
  const activeCount =
    value.categories.length +
    value.regions.length +
    value.durations.length +
    value.prices.length +
    (value.minRating > 0 ? 1 : 0);

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-semibold text-ink">ตัวกรอง</span>
        {activeCount > 0 && (
          <button
            onClick={() => onChange(emptyFilters)}
            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:text-primary-strong"
          >
            <RotateCcw className="size-3.5" />
            ล้าง ({activeCount})
          </button>
        )}
      </div>

      <Group title="ประเภททริป">
        <div className="space-y-1">
          {(Object.keys(CATEGORY_META) as Category[]).map((cat) => (
            <label
              key={cat}
              className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-2 text-sm transition-colors hover:bg-surface-2"
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={value.categories.includes(cat)}
                onChange={() => set({ categories: toggle(value.categories, cat) })}
              />
              <Check checked={value.categories.includes(cat)} />
              <CategoryIcon category={cat} className="size-4 text-primary" />
              <span className="text-ink-soft">{CATEGORY_META[cat].label}</span>
            </label>
          ))}
        </div>
      </Group>

      <Group title="ภูมิภาค">
        <div className="space-y-1">
          {(Object.keys(REGION_META) as Region[]).map((region) => (
            <label
              key={region}
              className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-2 text-sm transition-colors hover:bg-surface-2"
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={value.regions.includes(region)}
                onChange={() => set({ regions: toggle(value.regions, region) })}
              />
              <Check checked={value.regions.includes(region)} />
              <span className="text-ink-soft">{REGION_META[region]}</span>
            </label>
          ))}
        </div>
      </Group>

      <Group title="ระยะเวลา">
        <div className="space-y-1">
          {DURATION_BUCKETS.map((d) => (
            <label
              key={d.id}
              className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-2 text-sm transition-colors hover:bg-surface-2"
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={value.durations.includes(d.id)}
                onChange={() => set({ durations: toggle(value.durations, d.id) })}
              />
              <Check checked={value.durations.includes(d.id)} />
              <span className="text-ink-soft">{d.label}</span>
            </label>
          ))}
        </div>
      </Group>

      <Group title="ช่วงราคา (ต่อท่าน)">
        <div className="space-y-1">
          {PRICE_BUCKETS.map((p) => (
            <label
              key={p.id}
              className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-2 text-sm transition-colors hover:bg-surface-2"
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={value.prices.includes(p.id)}
                onChange={() => set({ prices: toggle(value.prices, p.id) })}
              />
              <Check checked={value.prices.includes(p.id)} />
              <span className="text-ink-soft">{p.label}</span>
            </label>
          ))}
        </div>
      </Group>

      <Group title="คะแนนรีวิวขั้นต่ำ">
        <div className="flex flex-wrap gap-2">
          {[0, 4, 4.5].map((r) => (
            <button
              key={r}
              onClick={() => set({ minRating: r })}
              className={cn(
                "inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-sm transition-colors",
                value.minRating === r
                  ? "border-primary bg-primary-soft text-primary-strong"
                  : "border-border-strong text-ink-soft hover:bg-surface-2",
              )}
            >
              {r === 0 ? (
                "ทั้งหมด"
              ) : (
                <>
                  <Star className="size-3.5 fill-[color:var(--gold)] text-[color:var(--gold)]" />
                  {r}+
                </>
              )}
            </button>
          ))}
        </div>
      </Group>
    </div>
  );
}

export function filterTours<
  T extends {
    category: Category;
    region: Region;
    durationDays: number;
    price: number;
    rating: number;
  },
>(tours: T[], f: FilterState): T[] {
  return tours.filter((t) => {
    if (f.categories.length && !f.categories.includes(t.category)) return false;
    if (f.regions.length && !f.regions.includes(t.region)) return false;
    if (f.durations.length) {
      const ok = f.durations.some((id) => {
        const b = DURATION_BUCKETS.find((x) => x.id === id);
        return b && t.durationDays >= b.min && t.durationDays <= b.max;
      });
      if (!ok) return false;
    }
    if (f.prices.length) {
      const ok = f.prices.some((id) => {
        const b = PRICE_BUCKETS.find((x) => x.id === id);
        return b && t.price >= b.min && t.price <= b.max;
      });
      if (!ok) return false;
    }
    if (f.minRating && t.rating < f.minRating) return false;
    return true;
  });
}
