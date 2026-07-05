"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  Printer,
  CalendarDays,
  Users,
  MapPin,
  Clock,
  Phone,
  Mail,
  Ticket,
  Compass,
  QrCode,
  Plane,
} from "lucide-react";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useBookings } from "@/lib/store/bookings";
import { useHydrated } from "@/lib/use-hydrated";
import { PAYMENT_META } from "@/lib/data/constants";
import {
  formatTHB,
  formatDateLong,
  durationLabel,
} from "@/lib/utils";

export function Voucher({ id }: { id: string }) {
  const bookings = useBookings((s) => s.bookings);
  const hydrated = useHydrated();
  const booking = bookings.find((b) => b.id === id);

  if (!hydrated) {
    return (
      <Container className="py-10">
        <Skeleton className="mx-auto h-[40rem] max-w-3xl" />
      </Container>
    );
  }

  if (!booking) {
    return (
      <Container className="py-20">
        <EmptyState
          icon={Compass}
          title="ไม่พบวอเชอร์นี้"
          description="การจองอาจถูกลบหรือลิงก์ไม่ถูกต้อง"
          action={
            <Link href="/bookings">
              <Button>ดูการจองทั้งหมด</Button>
            </Link>
          }
        />
      </Container>
    );
  }

  return (
    <Container className="py-8">
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/bookings"
          className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="size-4" />
          กลับไปการจองของฉัน
        </Link>
        <Button variant="outline" size="sm" onClick={() => window.print()}>
          <Printer className="size-4" />
          พิมพ์ / บันทึก PDF
        </Button>
      </div>

      <div className="print-page mx-auto max-w-3xl overflow-hidden rounded-2xl border border-border bg-surface shadow-card">
        {/* Header */}
        <div className="relative">
          <div className="relative h-40 overflow-hidden">
            <Image
              src={booking.heroImage}
              alt={booking.tourTitle}
              fill
              sizes="768px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-[linear-gradient(120deg,oklch(0.25_0.06_240/0.9),oklch(0.3_0.08_235/0.6))]" />
            <div className="absolute inset-0 flex flex-col justify-between p-6 text-white">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-display text-lg font-semibold">
                  <Compass className="size-5" />
                  Wanderlist
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur">
                  <Ticket className="size-3.5" />
                  วอเชอร์การเดินทาง
                </span>
              </div>
              <div>
                <p className="text-xs text-white/80">หมายเลขการจอง</p>
                <p className="tnum font-display text-2xl font-semibold">{booking.ref}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl font-semibold text-ink">
                {booking.tourTitle}
              </h1>
              <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-muted">
                <MapPin className="size-4 text-primary" />
                {booking.destination}
              </p>
            </div>
            <StatusBadge status={booking.status} />
          </div>

          {/* Key facts */}
          <div className="mt-6 grid grid-cols-2 gap-4 rounded-xl bg-surface-2 p-4 sm:grid-cols-4">
            <Fact icon={CalendarDays} label="วันเดินทาง" value={formatDateLong(booking.departureDate)} />
            <Fact icon={Clock} label="ระยะเวลา" value={durationLabel(booking.durationDays, booking.durationNights)} />
            <Fact icon={Users} label="ผู้เดินทาง" value={`${booking.travelers} ท่าน`} />
            <Fact icon={Plane} label="จุดนัดพบ" value="ตามอีเมลยืนยัน" />
          </div>

          {/* Travelers */}
          <section className="mt-6">
            <h2 className="text-sm font-semibold text-ink">รายชื่อผู้เดินทาง</h2>
            <ul className="mt-3 divide-y divide-border rounded-xl border border-border">
              {booking.travelerInfos.map((t, i) => (
                <li key={i} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                  <span className="flex items-center gap-3">
                    <span className="grid size-7 place-items-center rounded-full bg-primary-soft text-xs font-semibold text-primary-strong">
                      {i + 1}
                    </span>
                    <span className="font-medium text-ink">
                      {t.fullName || `ผู้เดินทางคนที่ ${i + 1}`}
                    </span>
                  </span>
                  <span className="rounded-full bg-surface-2 px-2.5 py-0.5 text-xs text-muted">
                    {t.type === "adult" ? "ผู้ใหญ่" : "เด็ก"}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {/* Contact + payment */}
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <section>
              <h2 className="text-sm font-semibold text-ink">ผู้ติดต่อ</h2>
              <div className="mt-3 space-y-2 text-sm text-ink-soft">
                <p className="font-medium">{booking.contactName}</p>
                <p className="flex items-center gap-2">
                  <Phone className="size-4 text-primary" />
                  {booking.contactPhone}
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="size-4 text-primary" />
                  {booking.contactEmail}
                </p>
              </div>
              {booking.note && (
                <p className="mt-3 rounded-lg bg-surface-2 p-3 text-xs text-muted">
                  หมายเหตุ: {booking.note}
                </p>
              )}
            </section>

            <section>
              <h2 className="text-sm font-semibold text-ink">สรุปการชำระเงิน</h2>
              <dl className="mt-3 space-y-1.5 text-sm">
                <Row label={`ค่าแพ็กเกจ (${booking.travelers} ท่าน)`} value={formatTHB(booking.unitPrice * booking.travelers)} />
                {booking.addOnTotal > 0 && (
                  <Row label="บริการเสริม" value={formatTHB(booking.addOnTotal)} />
                )}
                {booking.discount > 0 && (
                  <Row label="ส่วนลดกรุ๊ป" value={`-${formatTHB(booking.discount)}`} tone="success" />
                )}
                <Row label="ภาษี 7%" value={formatTHB(booking.tax)} muted />
                <div className="mt-1 flex items-center justify-between border-t border-border pt-2">
                  <span className="font-semibold text-ink">ยอดรวม</span>
                  <span className="tnum font-display text-lg font-semibold text-ink">
                    {formatTHB(booking.total)}
                  </span>
                </div>
              </dl>
              <p className="mt-3 text-xs text-muted">
                ชำระโดย: {PAYMENT_META[booking.paymentMethod].label}
              </p>
            </section>
          </div>

          {booking.addOnsSnapshot.length > 0 && (
            <section className="mt-6">
              <h2 className="text-sm font-semibold text-ink">บริการเสริมที่เลือก</h2>
              <ul className="mt-2 flex flex-wrap gap-2">
                {booking.addOnsSnapshot.map((a) => (
                  <li key={a.id} className="rounded-lg bg-surface-2 px-3 py-1.5 text-xs text-ink-soft">
                    {a.label}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Footer / QR */}
          <div className="mt-8 flex flex-col items-center gap-4 border-t border-dashed border-border-strong pt-6 sm:flex-row sm:justify-between">
            <div className="flex items-center gap-4">
              <span className="grid size-20 place-items-center rounded-xl border border-border bg-surface text-ink">
                <QrCode className="size-14" />
              </span>
              <div className="text-xs text-muted">
                <p className="font-medium text-ink">แสดงวอเชอร์นี้ ณ จุดนัดพบ</p>
                <p className="mt-1 tnum">รหัส: {booking.ref}</p>
                <p>ออกเมื่อ {formatDateLong(booking.createdAt)}</p>
              </div>
            </div>
            <p className="text-center text-[11px] leading-relaxed text-faint sm:text-right">
              Wanderlist Travel Co., Ltd.
              <br />
              hello@wanderlist.co · 02-123-4567
            </p>
          </div>
        </div>
      </div>
    </Container>
  );
}

function Fact({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div>
      <Icon className="size-4 text-primary" aria-hidden />
      <p className="mt-1.5 text-xs text-muted">{label}</p>
      <p className="text-sm font-semibold text-ink">{value}</p>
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
    <div className="flex items-center justify-between gap-4">
      <span className={muted ? "text-muted" : "text-muted"}>{label}</span>
      <span
        className={`tnum font-medium ${tone === "success" ? "text-success" : "text-ink"}`}
      >
        {value}
      </span>
    </div>
  );
}
