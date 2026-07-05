"use client";

import Link from "next/link";
import {
  Wallet,
  Ticket,
  Users,
  TrendingUp,
  ArrowRight,
  Map,
} from "lucide-react";
import { StatCard } from "@/components/admin/stat-card";
import {
  RevenueChart,
  TopToursChart,
  StatusPie,
} from "@/components/admin/dashboard-charts";
import { StatusBadge } from "@/components/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useBookings } from "@/lib/store/bookings";
import { useTours } from "@/lib/store/tours";
import { useHydrated } from "@/lib/use-hydrated";
import { STATUS_META } from "@/lib/data/constants";
import { formatTHB, formatNumber, formatDateMedium } from "@/lib/utils";
import type { BookingStatus } from "@/lib/types";

const MONTH_FMT = new Intl.DateTimeFormat("th-TH", { month: "short" });

function lastMonths(n: number) {
  const out: { key: string; label: string }[] = [];
  const now = new Date(2026, 6, 1); // July 2026 reference
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    out.push({
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
      label: MONTH_FMT.format(d),
    });
  }
  return out;
}

export default function AdminDashboard() {
  const bookings = useBookings((s) => s.bookings);
  const tours = useTours((s) => s.tours);
  const hydrated = useHydrated();

  if (!hydrated) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-80 lg:col-span-2" />
          <Skeleton className="h-80" />
        </div>
      </div>
    );
  }

  const paid = bookings.filter((b) => b.status !== "cancelled");
  const revenue = paid.reduce((s, b) => s + b.total, 0);
  const travelers = paid.reduce((s, b) => s + b.travelers, 0);
  const confirmed = bookings.filter((b) => b.status === "confirmed").length;
  const pending = bookings.filter((b) => b.status === "pending").length;

  // Revenue by month
  const months = lastMonths(6);
  const revenueData = months.map((m) => ({
    month: m.label,
    revenue: paid
      .filter((b) => b.createdAt.slice(0, 7) === m.key)
      .reduce((s, b) => s + b.total, 0),
  }));

  // Top tours by bookings
  const countByTour = new globalThis.Map<string, number>();
  bookings.forEach((b) =>
    countByTour.set(b.tourId, (countByTour.get(b.tourId) ?? 0) + 1),
  );
  const topTours = [...countByTour.entries()]
    .map(([tourId, count]) => ({
      name: tours.find((t) => t.id === tourId)?.destination ?? "อื่น ๆ",
      bookings: count,
    }))
    .sort((a, b) => b.bookings - a.bookings)
    .slice(0, 6);

  // Status distribution
  const statusData = (Object.keys(STATUS_META) as BookingStatus[]).map((key) => ({
    key,
    label: STATUS_META[key].label,
    value: bookings.filter((b) => b.status === key).length,
  }));

  const recent = [...bookings]
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
    .slice(0, 6);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink">ภาพรวมธุรกิจ</h1>
        <p className="mt-1 text-sm text-muted">
          สรุปยอดจอง รายได้ และแพ็กเกจยอดนิยม
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Wallet}
          label="รายได้รวม"
          value={formatTHB(revenue)}
          delta={{ value: "12.4%", up: true }}
          tone="primary"
        />
        <StatCard
          icon={Ticket}
          label="การจองทั้งหมด"
          value={formatNumber(bookings.length)}
          delta={{ value: "8.1%", up: true }}
          tone="accent"
        />
        <StatCard
          icon={Users}
          label="ผู้เดินทางรวม"
          value={formatNumber(travelers)}
          tone="success"
        />
        <StatCard
          icon={TrendingUp}
          label="ยืนยันแล้ว / รอชำระ"
          value={`${confirmed} / ${pending}`}
          tone="gold"
        />
      </div>

      {/* Charts row */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-ink">รายได้รายเดือน</h2>
              <p className="text-xs text-muted">6 เดือนล่าสุด</p>
            </div>
          </div>
          <RevenueChart data={revenueData} />
        </div>
        <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
          <h2 className="mb-4 font-semibold text-ink">สัดส่วนสถานะการจอง</h2>
          <StatusPie data={statusData} />
          <ul className="mt-4 grid grid-cols-2 gap-2 text-xs">
            {statusData.map((s) => (
              <li key={s.key} className="flex items-center gap-2 text-muted">
                <span
                  className="size-2.5 rounded-full"
                  style={{
                    background: {
                      confirmed: "var(--primary)",
                      pending: "var(--warning)",
                      completed: "var(--success)",
                      cancelled: "var(--faint)",
                    }[s.key],
                  }}
                />
                {s.label} ({s.value})
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Top tours + recent */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
          <h2 className="mb-4 font-semibold text-ink">ปลายทางยอดนิยม</h2>
          {topTours.length ? (
            <TopToursChart data={topTours} />
          ) : (
            <p className="py-12 text-center text-sm text-muted">ยังไม่มีข้อมูล</p>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-ink">การจองล่าสุด</h2>
            <Link
              href="/admin/bookings"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:text-primary-strong"
            >
              ดูทั้งหมด
              <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="-mx-2 overflow-x-auto">
            <table className="w-full min-w-[520px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted">
                  <th className="px-2 py-2 font-medium">รหัส</th>
                  <th className="px-2 py-2 font-medium">ลูกค้า</th>
                  <th className="px-2 py-2 font-medium">ปลายทาง</th>
                  <th className="px-2 py-2 font-medium">สถานะ</th>
                  <th className="px-2 py-2 text-right font-medium">ยอด</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((b) => (
                  <tr
                    key={b.id}
                    className="border-b border-border last:border-0 hover:bg-surface-2"
                  >
                    <td className="px-2 py-3 tnum text-muted">{b.ref}</td>
                    <td className="px-2 py-3 font-medium text-ink">{b.contactName}</td>
                    <td className="px-2 py-3 text-ink-soft">{b.destination}</td>
                    <td className="px-2 py-3">
                      <StatusBadge status={b.status} />
                    </td>
                    <td className="px-2 py-3 text-right tnum font-medium text-ink">
                      {formatTHB(b.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/admin/tours"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-on-primary shadow-sm transition-colors hover:bg-primary-strong"
        >
          <Map className="size-4" />
          จัดการทัวร์
        </Link>
        <Link
          href="/admin/bookings"
          className="inline-flex items-center gap-2 rounded-lg border border-border-strong bg-surface px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-surface-2"
        >
          <Ticket className="size-4" />
          จัดการการจอง
        </Link>
      </div>
    </div>
  );
}
