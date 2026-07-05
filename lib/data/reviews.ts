import type { Review } from "@/lib/types";
import { TOURS } from "@/lib/data/tours";

const AUTHORS = [
  "ปวีณา ศรีสุข", "ธนกร วงศ์ทอง", "จิราพร แก้วมณี", "ณัฐวุฒิ พรหมมา",
  "สุชานรี ทองดี", "อรรถพล เจริญสุข", "กมลชนก ใจดี", "พีระพงษ์ สายลม",
  "ศิริพร บุญมี", "วีรภัทร นาคเงิน", "ชนิกานต์ พิมพ์ทอง", "ธีรเดช อินทร์แก้ว",
  "รวิสรา ชูเกียรติ", "อนุชา แสงจันทร์", "เบญจวรรณ มากมี", "กฤษณะ วัฒนกุล",
];

const TITLES = [
  "ประทับใจสุด ๆ คุ้มค่าเกินราคา",
  "ทริปในฝันที่รอมานาน",
  "ไกด์ดูแลดีมาก จัดการทุกอย่างลงตัว",
  "วิวสวยเกินคำบรรยาย",
  "เหมาะกับครอบครัวและกลุ่มเพื่อน",
  "โปรแกรมแน่น เที่ยวคุ้ม พักสบาย",
  "จองง่าย เดินทางราบรื่นตลอด",
  "จะกลับมาใช้บริการอีกแน่นอน",
];

const BODIES = [
  "จองผ่านเว็บง่ายมาก ได้รับการยืนยันไว ทีมงานติดต่อกลับเร็ว โปรแกรมเดินทางเป็นไปตามที่ระบุทุกอย่าง ที่พักสะอาดวิวดี อาหารอร่อย ไกด์ให้ข้อมูลละเอียดและเป็นกันเอง ประทับใจมากค่ะ",
  "ไปกันมาทั้งครอบครัว เด็ก ๆ สนุกมาก ผู้ใหญ่ก็สบาย รถตรงเวลา ไม่ต้องรีบเร่ง มีเวลาถ่ายรูปเต็มที่ คุ้มค่ากับราคาที่จ่ายไปจริง ๆ",
  "ชอบที่กำหนดการเป็นวันต่อวันชัดเจน ทำให้วางแผนได้ง่าย ทุกจุดที่พาไปสวยและมีเรื่องราว ไกด์เล่าสนุก ได้ทั้งเที่ยวและความรู้",
  "บรรยากาศดีเกินคาด โดยเฉพาะช่วงเช้าที่วิวเปิด สวยจนต้องหยุดมอง ทีมงานถ่ายรูปให้ตลอด กลับมาพร้อมความทรงจำเต็มเปี่ยม",
  "คุ้มค่ามากสำหรับราคานี้ ที่พักดีกว่าที่คิด อาหารครบทุกมื้อตามรายการ ไม่มีพาเข้าร้านขายของแบบยัดเยียด เที่ยวสบายใจจริง ๆ",
  "เป็นทริปที่จัดการเรื่องการเดินทางได้ดีมาก ไม่มีสะดุด ทุกอย่างเป็นระบบ ตั้งแต่รับสนามบินจนส่งกลับ แนะนำเลยครับ",
];

const STYLES = ["เที่ยวกับครอบครัว", "คู่รัก", "กลุ่มเพื่อน", "เที่ยวคนเดียว", "ทริปพ่อแม่"];

// Deterministic pseudo-random from a seed string
function seeded(seedStr: string) {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const REVIEW_DATE_POOL = [
  "2026-06-18", "2026-06-02", "2026-05-21", "2026-05-09", "2026-04-27",
  "2026-04-11", "2026-03-30", "2026-03-15", "2026-02-28", "2026-02-10",
  "2026-01-24", "2026-01-08", "2025-12-19",
];

export const REVIEWS: Review[] = TOURS.flatMap((tour) => {
  const rand = seeded(tour.id);
  const count = 3 + Math.floor(rand() * 3); // 3-5 reviews each
  return Array.from({ length: count }, (_, i) => {
    const ratingRoll = rand();
    // Bias toward high ratings; avg ~4.7
    const rating = ratingRoll > 0.85 ? 4 : ratingRoll > 0.97 ? 3 : 5;
    const authorIdx = Math.floor(rand() * AUTHORS.length);
    return {
      id: `${tour.id}-rv-${i}`,
      tourId: tour.id,
      author: AUTHORS[authorIdx],
      avatarSeed: `${tour.id}${authorIdx}`,
      rating,
      date: REVIEW_DATE_POOL[Math.floor(rand() * REVIEW_DATE_POOL.length)],
      title: TITLES[Math.floor(rand() * TITLES.length)],
      body: BODIES[Math.floor(rand() * BODIES.length)],
      travelStyle: STYLES[Math.floor(rand() * STYLES.length)],
    };
  });
});

export function reviewsForTour(tourId: string): Review[] {
  return REVIEWS.filter((r) => r.tourId === tourId).sort(
    (a, b) => +new Date(b.date) - +new Date(a.date),
  );
}
