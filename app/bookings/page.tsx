"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  CalendarDays,
  Users,
  MapPin,
  Ticket,
  ChevronRight,
  Luggage,
  X,
} from "lucide-react";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { EmptyState } from "@/components/ui/empty-state";
import { ConfirmDialog } from "@/components/ui/modal";
import { StatusBadge } from "@/components/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useBookings } from "@/lib/store/bookings";
import { useUI } from "@/lib/store/ui";
import { useHydrated } from "@/lib/use-hydrated";
import { formatTHB, formatDateMedium, durationLabel } from "@/lib/utils";
import type { BookingStatus } from "@/lib/types";

type Tab = "all" | "upcoming" | BookingStatus;

const TABS: { value: Tab; label: string }[] = [
  { value: "all", label: "ทั้งหมด" },
  { value: "confirmed", label: "ยืนยันแล้ว" },
  { value: "pending", label: "รอชำระ" },
  { value: "completed", label: "เดินทางแล้ว" },
  { value: "cancelled", label: "ยกเลิก" },
];

export default function BookingsPage() {
  const bookings = useBookings((s) => s.bookings);
  const cancelBooking = useBookings((s) => s.cancelBooking);
  const toast = useUI((s) => s.toast);
  const hydrated = useHydrated();
  const [tab, setTab] = React.useState<Tab>("all");
  const [toCancel, setToCancel] = React.useState<string | null>(null);

  const sorted = [...bookings].sort(
    (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt),
  );
  const filtered = tab === "all" ? sorted : sorted.filter((b) => b.status === tab);

  const confirmCancel = () => {
    if (!toCancel) return;
    cancelBooking(toCancel);
    toast({ tone: "info", title: "ยกเลิกการจองแล้ว", description: "สถานะถูกอัปเดตเรียบร้อย" });
    setToCancel(null);
  };

  return (
    <div className="pb-20">
      <div className="border-b border-border bg-surface-2">
        <Container className="py-10 sm:py-12">
          <div className="flex items-center gap-2 text-sm text-primary">
            <Luggage className="size-4" />
            การเดินทางของฉัน
          </div>
          <h1 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">
            การจองของฉัน
          </h1>
          <p className="mt-2 text-muted">
            ติดตามสถานะ ดูวอเชอร์ และจัดการทริปทั้งหมดของคุณได้ที่นี่
          </p>
        </Container>
      </div>

      <Container className="pt-8">
        <div className="mb-6 overflow-x-auto pb-1">
          <Segmented
            options={TABS}
            value={tab}
            onChange={(v) => setTab(v)}
            ariaLabel="กรองตามสถานะ"
          />
        </div>

        {!hydrated ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-40 w-full" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Ticket}
            title={tab === "all" ? "ยังไม่มีการจอง" : "ไม่มีการจองในสถานะนี้"}
            description="เริ่มวางแผนทริปในฝันของคุณ แล้วการจองจะปรากฏที่นี่"
            action={
              <Link href="/tours">
                <Button>เลือกทัวร์</Button>
              </Link>
            }
          />
        ) : (
          <ul className="space-y-4">
            {filtered.map((b) => (
              <li
                key={b.id}
                className="group overflow-hidden rounded-2xl border border-border bg-surface shadow-sm transition-shadow hover:shadow-card"
              >
                <div className="grid sm:grid-cols-[200px_1fr]">
                  <Link
                    href={`/bookings/${b.id}`}
                    className="relative aspect-[16/9] overflow-hidden bg-surface-3 sm:aspect-auto"
                  >
                    <Image
                      src={b.heroImage}
                      alt={b.tourTitle}
                      fill
                      sizes="200px"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </Link>
                  <div className="flex flex-col p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <StatusBadge status={b.status} />
                          <span className="tnum text-xs text-muted">#{b.ref}</span>
                        </div>
                        <Link href={`/bookings/${b.id}`}>
                          <h2 className="mt-2 font-display text-lg font-semibold leading-snug text-ink transition-colors hover:text-primary-strong">
                            {b.tourTitle}
                          </h2>
                        </Link>
                      </div>
                      <div className="text-right">
                        <p className="tnum font-display text-lg font-semibold text-ink">
                          {formatTHB(b.total)}
                        </p>
                        <p className="text-xs text-muted">{b.travelers} ท่าน</p>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="size-4 text-primary" />
                        {b.destination}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="size-4 text-primary" />
                        {formatDateMedium(b.departureDate)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="size-4 text-primary" />
                        {durationLabel(b.durationDays, b.durationNights)}
                      </span>
                    </div>

                    <div className="mt-auto flex flex-wrap items-center gap-3 pt-4">
                      <Link href={`/bookings/${b.id}`}>
                        <Button size="sm">
                          <Ticket className="size-4" />
                          ดูวอเชอร์
                          <ChevronRight className="size-4" />
                        </Button>
                      </Link>
                      {(b.status === "confirmed" || b.status === "pending") && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-destructive hover:bg-destructive-soft"
                          onClick={() => setToCancel(b.id)}
                        >
                          <X className="size-4" />
                          ยกเลิก
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Container>

      <ConfirmDialog
        open={!!toCancel}
        onClose={() => setToCancel(null)}
        onConfirm={confirmCancel}
        title="ยืนยันการยกเลิก"
        message="คุณต้องการยกเลิกการจองนี้ใช่หรือไม่? การดำเนินการนี้ไม่สามารถย้อนกลับได้"
        confirmLabel="ยกเลิกการจอง"
        cancelLabel="ไม่ใช่ตอนนี้"
      />
    </div>
  );
}
