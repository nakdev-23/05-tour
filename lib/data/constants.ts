import type { Category, Region, PaymentMethod, BookingStatus } from "@/lib/types";

export const CATEGORY_META: Record<
  Category,
  { label: string; icon: string; blurb: string }
> = {
  beach: { label: "ทะเลและเกาะ", icon: "Waves", blurb: "หาดทรายขาว น้ำใส ดำน้ำดูปะการัง" },
  mountain: { label: "ภูเขาและธรรมชาติ", icon: "Mountain", blurb: "ทะเลหมอก ป่าเขา อากาศบริสุทธิ์" },
  city: { label: "เมืองและไลฟ์สไตล์", icon: "Building2", blurb: "ช้อปปิ้ง คาเฟ่ ชีวิตกลางเมือง" },
  culture: { label: "วัฒนธรรมและประวัติศาสตร์", icon: "Landmark", blurb: "วัดวาอาราม ชุมชนเก่า มรดกโลก" },
};

export const REGION_META: Record<Region, string> = {
  north: "ภาคเหนือ",
  south: "ภาคใต้",
  central: "ภาคกลาง",
  isan: "ภาคอีสาน",
  international: "ต่างประเทศ",
};

export const PAYMENT_META: Record<
  PaymentMethod,
  { label: string; note: string }
> = {
  promptpay: { label: "พร้อมเพย์ / QR", note: "สแกนจ่ายผ่านแอปธนาคาร" },
  card: { label: "บัตรเครดิต / เดบิต", note: "Visa, Mastercard, JCB" },
  banktransfer: { label: "โอนผ่านธนาคาร", note: "แจ้งสลิปหลังโอน" },
};

export const STATUS_META: Record<
  BookingStatus,
  { label: string; tone: "warning" | "success" | "primary" | "muted" }
> = {
  pending: { label: "รอชำระเงิน", tone: "warning" },
  confirmed: { label: "ยืนยันแล้ว", tone: "primary" },
  completed: { label: "เดินทางเสร็จสิ้น", tone: "success" },
  cancelled: { label: "ยกเลิก", tone: "muted" },
};

export const TAX_RATE = 0.07;

/** Group-size discount tiers applied per booking (encourages larger groups). */
export const groupDiscountRate = (travelers: number) => {
  if (travelers >= 6) return 0.1;
  if (travelers >= 4) return 0.05;
  return 0;
};

export const DURATION_BUCKETS = [
  { id: "short", label: "1–3 วัน", min: 1, max: 3 },
  { id: "mid", label: "4–5 วัน", min: 4, max: 5 },
  { id: "long", label: "6 วันขึ้นไป", min: 6, max: 99 },
] as const;

export const PRICE_BUCKETS = [
  { id: "b1", label: "ต่ำกว่า ฿10,000", min: 0, max: 9999 },
  { id: "b2", label: "฿10,000–20,000", min: 10000, max: 20000 },
  { id: "b3", label: "฿20,000–40,000", min: 20000, max: 40000 },
  { id: "b4", label: "มากกว่า ฿40,000", min: 40000, max: Infinity },
] as const;

export const SORT_OPTIONS = [
  { id: "recommended", label: "แนะนำ" },
  { id: "price-asc", label: "ราคาต่ำ → สูง" },
  { id: "price-desc", label: "ราคาสูง → ต่ำ" },
  { id: "rating", label: "คะแนนรีวิวสูงสุด" },
  { id: "duration", label: "ระยะเวลาสั้นสุด" },
] as const;

export type SortId = (typeof SORT_OPTIONS)[number]["id"];

/** Generic real-travel imagery via LoremFlickr with a stable lock from the seed. */
export const img = (seed: number | string, w: number, h: number) => {
  const n = typeof seed === "number" ? seed : Math.abs(hashSeed(seed));
  const lock = (n % 900) + 1;
  return `https://loremflickr.com/${w}/${h}/thailand,travel,landmark?lock=${lock}`;
};

function hashSeed(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h;
}
