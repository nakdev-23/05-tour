# จองทัวร์และแพ็กเกจท่องเที่ยว

เลือกแพ็กเกจ, ดู itinerary รายวัน, เลือกวัน/จำนวนผู้เดินทาง (คำนวณราคาสด), จองแบบหลายขั้นตอน→voucher และแผงแอดมิน

ส่วนหนึ่งของพอร์ตโฟลิโอ 10 เว็บ — ดูภาพรวมทั้งหมดที่ [`../README.md`](../README.md)

## Demo roles
traveler / admin — เป็น **mock login** (ไม่มีรหัสผ่านจริง) ข้อมูลเก็บใน localStorage และคงอยู่หลัง refresh

## Routes
- `/`
- `/admin`
- `/admin/bookings`
- `/admin/tours`
- `/booking/[id]`
- `/bookings`
- `/bookings/[id]`
- `/tours`
- `/tours/[id]`

## Tech stack
Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · **Zustand** (persist) · lucide-react · framer-motion · recharts

โค้ด/ข้อมูลเป็น mock ทั้งหมด ไม่มี backend — โฟลว์หลักทำงานครบผ่าน client store

## รันโปรเจกต์
```bash
npm install      # ครั้งแรกเท่านั้น
npm run dev      # http://localhost:3000
# หลายแอปพร้อมกัน: npm run dev -- -p 3005
npm run build    # production build
```

## โครงสร้าง
```
app/            routes (App Router)
components/      UI primitives + feature components
lib/store/       Zustand stores (persisted)
lib/data/        mock seed data (บริบทไทย)
lib/utils.ts     cn() + ตัวจัดรูปแบบ THB/วันที่
```

> ดีไซน์ยึด `_shared/design-systems/05-tour.md` (สร้างด้วย skill ui-ux-pro-max) และกฎ craft ของ impeccable
