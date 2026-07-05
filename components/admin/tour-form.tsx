"use client";

import * as React from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Select } from "@/components/ui/input";
import { CATEGORY_META, REGION_META } from "@/lib/data/constants";
import { uid } from "@/lib/utils";
import type { Tour, Category, Region, ItineraryDay } from "@/lib/types";

interface FormValues {
  title: string;
  destination: string;
  country: string;
  region: Region;
  category: Category;
  price: string;
  originalPrice: string;
  durationDays: string;
  groupSizeMax: string;
  imageSeed: string;
  summary: string;
  description: string;
  featured: boolean;
  active: boolean;
}

const empty: FormValues = {
  title: "",
  destination: "",
  country: "ประเทศไทย",
  region: "north",
  category: "mountain",
  price: "",
  originalPrice: "",
  durationDays: "3",
  groupSizeMax: "16",
  imageSeed: String(Math.floor(Math.random() * 900) + 100),
  summary: "",
  description: "",
  featured: false,
  active: true,
};

function fromTour(t: Tour): FormValues {
  return {
    title: t.title,
    destination: t.destination,
    country: t.country,
    region: t.region,
    category: t.category,
    price: String(t.price),
    originalPrice: t.originalPrice ? String(t.originalPrice) : "",
    durationDays: String(t.durationDays),
    groupSizeMax: String(t.groupSizeMax),
    imageSeed: String(t.imageSeed),
    summary: t.summary,
    description: t.description,
    featured: t.featured,
    active: t.active,
  };
}

const g = (seed: number, w: number, h: number) =>
  `https://loremflickr.com/${w}/${h}/thailand,travel,landmark?lock=${(seed % 900) + 1}`;

function genItinerary(days: number, destination: string): ItineraryDay[] {
  return Array.from({ length: days }, (_, i) => ({
    day: i + 1,
    title:
      i === 0
        ? `เดินทางถึง${destination}`
        : i === days - 1
          ? "อิสระและเดินทางกลับ"
          : `สำรวจ${destination} วันที่ ${i + 1}`,
    summary: "รายละเอียดกิจกรรมประจำวัน ปรับแก้ได้ในภายหลัง",
    activities: ["กิจกรรมนำเที่ยวตามโปรแกรม", "พักผ่อนตามอัธยาศัย"],
    meals: i === 0 ? ["dinner"] : i === days - 1 ? ["breakfast"] : ["breakfast", "lunch"],
    stay: i === days - 1 ? undefined : `ที่พักระดับมาตรฐานใน${destination}`,
  }));
}

const FUTURE_DATES = [
  "2026-08-15",
  "2026-09-19",
  "2026-10-17",
  "2026-11-21",
  "2026-12-12",
];

export function TourForm({
  open,
  onClose,
  onSave,
  editing,
}: {
  open: boolean;
  onClose: () => void;
  onSave: (tour: Tour) => void;
  editing: Tour | null;
}) {
  const [values, setValues] = React.useState<FormValues>(empty);
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  React.useEffect(() => {
    if (!open) return;
    setValues(editing ? fromTour(editing) : { ...empty, imageSeed: String(Math.floor(Math.random() * 900) + 100) });
    setErrors({});
  }, [open, editing]);

  const set = (patch: Partial<FormValues>) =>
    setValues((v) => ({ ...v, ...patch }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (values.title.trim().length < 4) e.title = "กรุณากรอกชื่อแพ็กเกจ";
    if (values.destination.trim().length < 2) e.destination = "กรุณากรอกปลายทาง";
    if (!Number(values.price) || Number(values.price) <= 0)
      e.price = "กรุณากรอกราคาที่ถูกต้อง";
    if (
      values.originalPrice &&
      Number(values.originalPrice) <= Number(values.price)
    )
      e.originalPrice = "ราคาก่อนลดต้องมากกว่าราคาขาย";
    if (!Number(values.durationDays) || Number(values.durationDays) < 1)
      e.durationDays = "อย่างน้อย 1 วัน";
    if (values.summary.trim().length < 10) e.summary = "อย่างน้อย 10 ตัวอักษร";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const save = () => {
    if (!validate()) return;
    const days = Number(values.durationDays);
    const nights = Math.max(0, days - 1);
    const seed = Number(values.imageSeed) || 100;

    const base: Tour = editing
      ? { ...editing }
      : {
          id: `${uid("tour")}`,
          slug: "",
          title: "",
          destination: "",
          country: "",
          region: "north",
          category: "mountain",
          summary: "",
          description: "",
          price: 0,
          durationDays: days,
          durationNights: nights,
          groupSizeMax: 16,
          rating: 4.7,
          reviewCount: 0,
          featured: false,
          heroImage: "",
          gallery: [],
          imageSeed: seed,
          highlights: [
            `สัมผัสเสน่ห์${values.destination}อย่างใกล้ชิด`,
            "ที่พักคุณภาพและไกด์ดูแลตลอดทริป",
            "กำหนดการยืดหยุ่น เที่ยวสบายไม่เร่งรีบ",
          ],
          itinerary: [],
          inclusions: [
            "รถปรับอากาศพร้อมคนขับ",
            "ที่พักตามระบุ",
            "อาหารตามรายการ",
            "ไกด์นำเที่ยว",
            "ค่าเข้าชมสถานที่",
          ],
          exclusions: ["ค่าใช้จ่ายส่วนตัว", "ทิปไกด์และคนขับ"],
          addOns: [
            {
              id: "ins",
              label: "ประกันการเดินทางพลัส",
              description: "คุ้มครองสูงสุด 2,000,000 บาท",
              price: 450,
            },
            {
              id: "photo",
              label: "ช่างภาพติดตามทริป",
              description: "ภาพถ่ายมืออาชีพตลอดการเดินทาง",
              price: 1200,
            },
          ],
          departureDates: FUTURE_DATES,
          startPoint: `จุดนัดพบ ${values.destination}`,
          createdAt: new Date().toISOString(),
          active: true,
        };

    const tour: Tour = {
      ...base,
      title: values.title.trim(),
      slug: base.slug || base.id,
      destination: values.destination.trim(),
      country: values.country.trim(),
      region: values.region,
      category: values.category,
      price: Number(values.price),
      originalPrice: values.originalPrice ? Number(values.originalPrice) : undefined,
      durationDays: days,
      durationNights: nights,
      groupSizeMax: Number(values.groupSizeMax) || 16,
      imageSeed: seed,
      summary: values.summary.trim(),
      description: values.description.trim() || values.summary.trim(),
      featured: values.featured,
      active: values.active,
      heroImage: g(seed, 1600, 1000),
      gallery: [
        g(seed, 900, 700),
        g(seed + 100, 900, 700),
        g(seed + 200, 900, 700),
        g(seed + 300, 900, 700),
        g(seed + 400, 900, 700),
      ],
      itinerary:
        editing && editing.durationDays === days
          ? editing.itinerary
          : genItinerary(days, values.destination.trim()),
      startPoint: base.startPoint,
    };

    onSave(tour);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? "แก้ไขแพ็กเกจทัวร์" : "เพิ่มแพ็กเกจทัวร์"}
      description="ข้อมูลจะแสดงบนหน้าเว็บทันทีหลังบันทึก"
      size="lg"
    >
      <div className="max-h-[65vh] space-y-4 overflow-y-auto pr-1">
        <Input
          label="ชื่อแพ็กเกจ"
          required
          value={values.title}
          onChange={(e) => set({ title: e.target.value })}
          error={errors.title}
          placeholder="เช่น เชียงใหม่ ดอยอินทนนท์ 4 วัน"
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="ปลายทาง"
            required
            value={values.destination}
            onChange={(e) => set({ destination: e.target.value })}
            error={errors.destination}
          />
          <Input
            label="ประเทศ"
            value={values.country}
            onChange={(e) => set({ country: e.target.value })}
          />
          <Select
            label="ภูมิภาค"
            value={values.region}
            onChange={(e) => set({ region: e.target.value as Region })}
          >
            {(Object.keys(REGION_META) as Region[]).map((r) => (
              <option key={r} value={r}>
                {REGION_META[r]}
              </option>
            ))}
          </Select>
          <Select
            label="ประเภททริป"
            value={values.category}
            onChange={(e) => set({ category: e.target.value as Category })}
          >
            {(Object.keys(CATEGORY_META) as Category[]).map((c) => (
              <option key={c} value={c}>
                {CATEGORY_META[c].label}
              </option>
            ))}
          </Select>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            label="ราคา/ท่าน (บาท)"
            required
            inputMode="numeric"
            value={values.price}
            onChange={(e) => set({ price: e.target.value })}
            error={errors.price}
          />
          <Input
            label="ราคาก่อนลด"
            inputMode="numeric"
            value={values.originalPrice}
            onChange={(e) => set({ originalPrice: e.target.value })}
            error={errors.originalPrice}
          />
          <Input
            label="จำนวนวัน"
            required
            inputMode="numeric"
            value={values.durationDays}
            onChange={(e) => set({ durationDays: e.target.value })}
            error={errors.durationDays}
          />
          <Input
            label="กรุ๊ปสูงสุด"
            inputMode="numeric"
            value={values.groupSizeMax}
            onChange={(e) => set({ groupSizeMax: e.target.value })}
          />
        </div>

        <Textarea
          label="สรุปสั้น"
          required
          value={values.summary}
          onChange={(e) => set({ summary: e.target.value })}
          error={errors.summary}
          placeholder="ประโยคดึงดูดสั้น ๆ ที่แสดงในการ์ด"
        />
        <Textarea
          label="รายละเอียด"
          value={values.description}
          onChange={(e) => set({ description: e.target.value })}
          placeholder="คำอธิบายแบบเต็มในหน้ารายละเอียด"
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Image seed (รูปภาพ)"
            inputMode="numeric"
            value={values.imageSeed}
            onChange={(e) => set({ imageSeed: e.target.value })}
            hint="ตัวเลขกำหนดรูปตัวอย่าง"
          />
          <div className="flex items-end gap-5 pb-1">
            <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-soft">
              <input
                type="checkbox"
                checked={values.featured}
                onChange={(e) => set({ featured: e.target.checked })}
                className="size-4 accent-[color:var(--primary)]"
              />
              แนะนำ
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-soft">
              <input
                type="checkbox"
                checked={values.active}
                onChange={(e) => set({ active: e.target.checked })}
                className="size-4 accent-[color:var(--primary)]"
              />
              เปิดขาย
            </label>
          </div>
        </div>
      </div>

      <div className="mt-6 flex justify-end gap-3 border-t border-border pt-5">
        <Button variant="outline" onClick={onClose}>
          ยกเลิก
        </Button>
        <Button onClick={save}>
          {editing ? "บันทึกการแก้ไข" : "เพิ่มแพ็กเกจ"}
        </Button>
      </div>
    </Modal>
  );
}
