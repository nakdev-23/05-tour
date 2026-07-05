"use client";

import * as React from "react";
import Link from "next/link";
import { Search, Ticket, ExternalLink, Users, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/ui/modal";
import { StatusBadge } from "@/components/status-badge";
import { useBookings } from "@/lib/store/bookings";
import { useUI } from "@/lib/store/ui";
import { useHydrated } from "@/lib/use-hydrated";
import { STATUS_META } from "@/lib/data/constants";
import { formatTHB, formatDateMedium } from "@/lib/utils";
import type { BookingStatus } from "@/lib/types";

type Tab = "all" | BookingStatus;

const TABS: { value: Tab; label: string }[] = [
  { value: "all", label: "ทั้งหมด" },
  { value: "pending", label: "รอชำระ" },
  { value: "confirmed", label: "ยืนยันแล้ว" },
  { value: "completed", label: "เดินทางแล้ว" },
  { value: "cancelled", label: "ยกเลิก" },
];

const STATUS_OPTIONS = Object.keys(STATUS_META) as BookingStatus[];

export default function AdminBookingsPage() {
  const bookings = useBookings((s) => s.bookings);
  const setStatus = useBookings((s) => s.setStatus);
  const resetSeed = useBookings((s) => s.resetSeed);
  const toast = useUI((s) => s.toast);
  const hydrated = useHydrated();

  const [tab, setTab] = React.useState<Tab>("all");
  const [query, setQuery] = React.useState("");
  const [resetOpen, setResetOpen] = React.useState(false);

  const sorted = [...bookings].sort(
    (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt),
  );
  const filtered = sorted
    .filter((b) => (tab === "all" ? true : b.status === tab))
    .filter((b) => {
      const q = query.toLowerCase();
      return (
        !q ||
        b.ref.toLowerCase().includes(q) ||
        b.contactName.toLowerCase().includes(q) ||
        b.destination.toLowerCase().includes(q)
      );
    });

  const changeStatus = (id: string, status: BookingStatus, ref: string) => {
    setStatus(id, status);
    toast({
      tone: "success",
      title: "อัปเดตสถานะแล้ว",
      description: `${ref} → ${STATUS_META[status].label}`,
    });
  };

  const counts = STATUS_OPTIONS.reduce(
    (acc, s) => ({ ...acc, [s]: bookings.filter((b) => b.status === s).length }),
    {} as Record<BookingStatus, number>,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink">
            จัดการการจอง
          </h1>
          <p className="mt-1 text-sm text-muted">
            ตรวจสอบและอัปเดตสถานะการจองของลูกค้า
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setResetOpen(true)}>
          <RotateCcw className="size-4" />
          รีเซ็ตข้อมูล
        </Button>
      </div>

      {/* Summary chips */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {STATUS_OPTIONS.map((s) => (
          <button
            key={s}
            onClick={() => setTab(s)}
            className={`rounded-xl border p-4 text-left transition-colors ${
              tab === s
                ? "border-primary bg-primary-soft/50"
                : "border-border bg-surface hover:bg-surface-2"
            }`}
          >
            <p className="tnum font-display text-2xl font-semibold text-ink">
              {hydrated ? counts[s] : "—"}
            </p>
            <p className="mt-0.5 text-xs text-muted">{STATUS_META[s].label}</p>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหารหัส ชื่อ หรือปลายทาง"
            aria-label="ค้นหาการจอง"
            className="h-10 w-full rounded-lg border border-border-strong bg-surface pl-9 pr-3 text-sm text-ink placeholder:text-faint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          />
        </div>
        <div className="overflow-x-auto">
          <Segmented options={TABS} value={tab} onChange={(v) => setTab(v)} size="sm" />
        </div>
      </div>

      {!hydrated ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-16" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Ticket}
          title="ไม่พบการจอง"
          description={query ? "ลองปรับคำค้นหา" : "ยังไม่มีการจองในสถานะนี้"}
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-2xl border border-border bg-surface lg:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-2 text-left text-xs text-muted">
                  <th className="px-4 py-3 font-medium">รหัส</th>
                  <th className="px-4 py-3 font-medium">ลูกค้า</th>
                  <th className="px-4 py-3 font-medium">แพ็กเกจ</th>
                  <th className="px-4 py-3 font-medium">เดินทาง</th>
                  <th className="px-4 py-3 text-right font-medium">ยอด</th>
                  <th className="px-4 py-3 font-medium">สถานะ</th>
                  <th className="px-4 py-3 text-right font-medium">จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((b) => (
                  <tr
                    key={b.id}
                    className="border-b border-border last:border-0 hover:bg-surface-2"
                  >
                    <td className="px-4 py-3 tnum text-muted">{b.ref}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-ink">{b.contactName}</p>
                      <p className="text-xs text-muted">{b.contactPhone}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="line-clamp-1 max-w-[200px] text-ink-soft">
                        {b.destination}
                      </p>
                      <p className="inline-flex items-center gap-1 text-xs text-muted">
                        <Users className="size-3" />
                        {b.travelers} ท่าน
                      </p>
                    </td>
                    <td className="px-4 py-3 text-ink-soft">
                      {formatDateMedium(b.departureDate)}
                    </td>
                    <td className="px-4 py-3 text-right tnum font-medium text-ink">
                      {formatTHB(b.total)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={b.status} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <select
                          value={b.status}
                          onChange={(e) =>
                            changeStatus(b.id, e.target.value as BookingStatus, b.ref)
                          }
                          aria-label={`เปลี่ยนสถานะ ${b.ref}`}
                          className="h-9 cursor-pointer rounded-lg border border-border-strong bg-surface pl-2.5 pr-7 text-xs text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>
                              {STATUS_META[s].label}
                            </option>
                          ))}
                        </select>
                        <Link
                          href={`/bookings/${b.id}`}
                          target="_blank"
                          className="grid size-9 place-items-center rounded-lg text-muted transition-colors hover:bg-surface-3 hover:text-ink"
                          aria-label="ดูวอเชอร์"
                        >
                          <ExternalLink className="size-4" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 lg:hidden">
            {filtered.map((b) => (
              <div key={b.id} className="rounded-xl border border-border bg-surface p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="tnum text-xs text-muted">{b.ref}</p>
                    <p className="font-medium text-ink">{b.contactName}</p>
                    <p className="text-xs text-muted">{b.destination}</p>
                  </div>
                  <StatusBadge status={b.status} />
                </div>
                <div className="mt-3 flex items-center justify-between text-sm">
                  <span className="text-muted">{formatDateMedium(b.departureDate)}</span>
                  <span className="tnum font-semibold text-ink">{formatTHB(b.total)}</span>
                </div>
                <div className="mt-3 flex items-center gap-2 border-t border-border pt-3">
                  <select
                    value={b.status}
                    onChange={(e) =>
                      changeStatus(b.id, e.target.value as BookingStatus, b.ref)
                    }
                    aria-label={`เปลี่ยนสถานะ ${b.ref}`}
                    className="h-9 flex-1 cursor-pointer rounded-lg border border-border-strong bg-surface px-2.5 text-sm text-ink"
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {STATUS_META[s].label}
                      </option>
                    ))}
                  </select>
                  <Link href={`/bookings/${b.id}`} target="_blank">
                    <Button size="sm" variant="outline">
                      <ExternalLink className="size-4" />
                      วอเชอร์
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={() => {
          resetSeed();
          setResetOpen(false);
          toast({ tone: "info", title: "รีเซ็ตข้อมูลการจองแล้ว" });
        }}
        title="รีเซ็ตข้อมูลการจอง"
        message="คืนค่ารายการการจองกลับเป็นชุดข้อมูลตัวอย่างเริ่มต้น การจองที่สร้างใหม่จะหายไป"
        confirmLabel="รีเซ็ต"
        tone="primary"
      />
    </div>
  );
}
