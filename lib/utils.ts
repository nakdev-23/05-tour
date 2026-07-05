import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

const thb = new Intl.NumberFormat("th-TH", {
  style: "currency",
  currency: "THB",
  maximumFractionDigits: 0,
});

const thbDecimal = new Intl.NumberFormat("th-TH", {
  style: "currency",
  currency: "THB",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const numberFmt = new Intl.NumberFormat("th-TH");

/** Format a THB price with no decimals, e.g. ฿12,900 */
export const formatTHB = (value: number) => thb.format(value);

/** Format a THB price with 2 decimals, for line items / receipts */
export const formatTHBExact = (value: number) => thbDecimal.format(value);

/** Plain grouped number, e.g. 1,240 */
export const formatNumber = (value: number) => numberFmt.format(value);

/** Compact THB for dashboards, e.g. ฿1.2M / ฿890K */
export const formatTHBCompact = (value: number) => {
  if (Math.abs(value) >= 1_000_000)
    return `฿${(value / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (Math.abs(value) >= 1_000)
    return `฿${(value / 1_000).toFixed(0)}K`;
  return thb.format(value);
};

const longDate = new Intl.DateTimeFormat("th-TH", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

const mediumDate = new Intl.DateTimeFormat("th-TH", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const shortDate = new Intl.DateTimeFormat("th-TH", {
  day: "numeric",
  month: "short",
});

const dateTime = new Intl.DateTimeFormat("th-TH", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const toDate = (value: string | number | Date) =>
  value instanceof Date ? value : new Date(value);

/** e.g. 3 กรกฎาคม 2569 (Buddhist era via th-TH locale) */
export const formatDateLong = (value: string | number | Date) =>
  longDate.format(toDate(value));

export const formatDateMedium = (value: string | number | Date) =>
  mediumDate.format(toDate(value));

export const formatDateShort = (value: string | number | Date) =>
  shortDate.format(toDate(value));

export const formatDateTime = (value: string | number | Date) =>
  dateTime.format(toDate(value));

/** ISO date-only string (YYYY-MM-DD) for <input type="date"> and keys */
export const toISODate = (value: Date) => {
  const y = value.getFullYear();
  const m = String(value.getMonth() + 1).padStart(2, "0");
  const d = String(value.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

export const addDays = (value: string | number | Date, days: number) => {
  const d = toDate(value);
  const copy = new Date(d);
  copy.setDate(copy.getDate() + days);
  return copy;
};

/** Whole days between two dates (b - a) */
export const daysBetween = (
  a: string | number | Date,
  b: string | number | Date,
) => {
  const ms = toDate(b).getTime() - toDate(a).getTime();
  return Math.round(ms / 86_400_000);
};

/** Format a day/night duration label, e.g. "5 วัน 4 คืน" */
export const durationLabel = (days: number, nights: number) =>
  `${days} วัน ${nights} คืน`;

export const pluralTravelers = (count: number) => `${count} ท่าน`;

/** Short human relative time in Thai, e.g. "2 วันที่แล้ว" */
export const relativeTime = (value: string | number | Date) => {
  const diff = Date.now() - toDate(value).getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 1) return "เมื่อสักครู่";
  if (mins < 60) return `${mins} นาทีที่แล้ว`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} ชั่วโมงที่แล้ว`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days} วันที่แล้ว`;
  const months = Math.round(days / 30);
  if (months < 12) return `${months} เดือนที่แล้ว`;
  return `${Math.round(months / 12)} ปีที่แล้ว`;
};

/** Deterministic id */
export const uid = (prefix = "id") =>
  `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

/** Clamp a number */
export const clamp = (n: number, min: number, max: number) =>
  Math.min(Math.max(n, min), max);

/** Average of a numeric list, 0 if empty */
export const average = (nums: number[]) =>
  nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;

/** Booking reference code, e.g. WL-7Q3K9 */
export const bookingRef = () =>
  `WL-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
