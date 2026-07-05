"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  ExternalLink,
  Map as MapIcon,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { ConfirmDialog } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import { Segmented } from "@/components/ui/segmented";
import { TourForm } from "@/components/admin/tour-form";
import { CategoryIcon } from "@/components/category-icon";
import { useTours } from "@/lib/store/tours";
import { useUI } from "@/lib/store/ui";
import { useHydrated } from "@/lib/use-hydrated";
import { CATEGORY_META } from "@/lib/data/constants";
import { formatTHB, durationLabel } from "@/lib/utils";
import type { Tour } from "@/lib/types";

type Filter = "all" | "active" | "inactive";

export default function AdminToursPage() {
  const tours = useTours((s) => s.tours);
  const addTour = useTours((s) => s.addTour);
  const updateTour = useTours((s) => s.updateTour);
  const deleteTour = useTours((s) => s.deleteTour);
  const toggleActive = useTours((s) => s.toggleActive);
  const resetSeed = useTours((s) => s.resetSeed);
  const toast = useUI((s) => s.toast);
  const hydrated = useHydrated();

  const [query, setQuery] = React.useState("");
  const [filter, setFilter] = React.useState<Filter>("all");
  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Tour | null>(null);
  const [toDelete, setToDelete] = React.useState<Tour | null>(null);
  const [resetOpen, setResetOpen] = React.useState(false);

  const filtered = tours
    .filter((t) =>
      filter === "all" ? true : filter === "active" ? t.active : !t.active,
    )
    .filter((t) => {
      const q = query.toLowerCase();
      return (
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.destination.toLowerCase().includes(q)
      );
    });

  const openNew = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (t: Tour) => {
    setEditing(t);
    setFormOpen(true);
  };

  const handleSave = (tour: Tour) => {
    if (editing) {
      updateTour(editing.id, tour);
      toast({ tone: "success", title: "บันทึกการแก้ไขแล้ว", description: tour.title });
    } else {
      addTour(tour);
      toast({ tone: "success", title: "เพิ่มแพ็กเกจใหม่แล้ว", description: tour.title });
    }
    setFormOpen(false);
  };

  const confirmDelete = () => {
    if (!toDelete) return;
    deleteTour(toDelete.id);
    toast({ tone: "info", title: "ลบแพ็กเกจแล้ว", description: toDelete.title });
    setToDelete(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink">จัดการทัวร์</h1>
          <p className="mt-1 text-sm text-muted">
            เพิ่ม แก้ไข และควบคุมการแสดงผลของแพ็กเกจ
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setResetOpen(true)}>
            <RotateCcw className="size-4" />
            รีเซ็ตข้อมูล
          </Button>
          <Button size="sm" onClick={openNew}>
            <Plus className="size-4" />
            เพิ่มแพ็กเกจ
          </Button>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหาชื่อหรือปลายทาง"
            aria-label="ค้นหาทัวร์"
            className="h-10 w-full rounded-lg border border-border-strong bg-surface pl-9 pr-3 text-sm text-ink placeholder:text-faint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          />
        </div>
        <Segmented
          options={[
            { value: "all", label: "ทั้งหมด" },
            { value: "active", label: "เปิดขาย" },
            { value: "inactive", label: "ปิดขาย" },
          ]}
          value={filter}
          onChange={(v) => setFilter(v)}
          size="sm"
        />
      </div>

      {!hydrated ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={MapIcon}
          title="ไม่พบแพ็กเกจ"
          description={query ? "ลองปรับคำค้นหา" : "เริ่มต้นด้วยการเพิ่มแพ็กเกจแรกของคุณ"}
          action={
            <Button onClick={openNew}>
              <Plus className="size-4" />
              เพิ่มแพ็กเกจ
            </Button>
          }
        />
      ) : (
        <>
          <p className="text-sm text-muted">พบ {filtered.length} แพ็กเกจ</p>
          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-2xl border border-border bg-surface md:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-2 text-left text-xs text-muted">
                  <th className="px-4 py-3 font-medium">แพ็กเกจ</th>
                  <th className="px-4 py-3 font-medium">ประเภท</th>
                  <th className="px-4 py-3 font-medium">ระยะเวลา</th>
                  <th className="px-4 py-3 text-right font-medium">ราคา</th>
                  <th className="px-4 py-3 font-medium">สถานะ</th>
                  <th className="px-4 py-3 text-right font-medium">จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((t) => (
                  <tr
                    key={t.id}
                    className="border-b border-border last:border-0 hover:bg-surface-2"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-surface-3">
                          <Image
                            src={t.heroImage}
                            alt=""
                            fill
                            sizes="44px"
                            className="object-cover"
                          />
                        </span>
                        <span className="min-w-0">
                          <span className="line-clamp-1 font-medium text-ink">
                            {t.title}
                          </span>
                          <span className="text-xs text-muted">
                            {t.destination}
                            {t.featured && " · แนะนำ"}
                          </span>
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone="muted">
                        <CategoryIcon category={t.category} className="size-3" />
                        {CATEGORY_META[t.category].label}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-ink-soft">
                      {durationLabel(t.durationDays, t.durationNights)}
                    </td>
                    <td className="px-4 py-3 text-right tnum font-medium text-ink">
                      {formatTHB(t.price)}
                    </td>
                    <td className="px-4 py-3">
                      {t.active ? (
                        <Badge tone="success">เปิดขาย</Badge>
                      ) : (
                        <Badge tone="muted">ปิดขาย</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <IconBtn
                          label={t.active ? "ปิดขาย" : "เปิดขาย"}
                          onClick={() => toggleActive(t.id)}
                        >
                          {t.active ? (
                            <EyeOff className="size-4" />
                          ) : (
                            <Eye className="size-4" />
                          )}
                        </IconBtn>
                        <Link
                          href={`/tours/${t.id}`}
                          target="_blank"
                          className="grid size-9 place-items-center rounded-lg text-muted transition-colors hover:bg-surface-3 hover:text-ink"
                          aria-label="ดูหน้าเว็บ"
                        >
                          <ExternalLink className="size-4" />
                        </Link>
                        <IconBtn label="แก้ไข" onClick={() => openEdit(t)}>
                          <Pencil className="size-4" />
                        </IconBtn>
                        <IconBtn
                          label="ลบ"
                          danger
                          onClick={() => setToDelete(t)}
                        >
                          <Trash2 className="size-4" />
                        </IconBtn>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 md:hidden">
            {filtered.map((t) => (
              <div
                key={t.id}
                className="rounded-xl border border-border bg-surface p-4"
              >
                <div className="flex gap-3">
                  <span className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-surface-3">
                    <Image src={t.heroImage} alt="" fill sizes="64px" className="object-cover" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 font-medium text-ink">{t.title}</p>
                    <p className="text-xs text-muted">{t.destination}</p>
                    <div className="mt-1.5 flex items-center gap-2">
                      <span className="tnum text-sm font-semibold text-ink">
                        {formatTHB(t.price)}
                      </span>
                      {t.active ? (
                        <Badge tone="success">เปิดขาย</Badge>
                      ) : (
                        <Badge tone="muted">ปิดขาย</Badge>
                      )}
                    </div>
                  </div>
                </div>
                <div className="mt-3 flex gap-2 border-t border-border pt-3">
                  <Button size="sm" variant="outline" className="flex-1" onClick={() => openEdit(t)}>
                    <Pencil className="size-4" />
                    แก้ไข
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => toggleActive(t.id)}>
                    {t.active ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-destructive hover:bg-destructive-soft"
                    onClick={() => setToDelete(t)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <TourForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSave={handleSave}
        editing={editing}
      />

      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        onConfirm={confirmDelete}
        title="ลบแพ็กเกจ"
        message={`ต้องการลบ “${toDelete?.title}” ใช่หรือไม่? การจองที่มีอยู่จะไม่ถูกลบ แต่แพ็กเกจจะหายจากหน้าเว็บ`}
        confirmLabel="ลบแพ็กเกจ"
      />

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={() => {
          resetSeed();
          setResetOpen(false);
          toast({ tone: "info", title: "รีเซ็ตข้อมูลทัวร์แล้ว" });
        }}
        title="รีเซ็ตข้อมูลทัวร์"
        message="คืนค่ารายการทัวร์กลับเป็นชุดข้อมูลตัวอย่างเริ่มต้น การเปลี่ยนแปลงทั้งหมดจะหายไป"
        confirmLabel="รีเซ็ต"
        tone="primary"
      />
    </div>
  );
}

function IconBtn({
  label,
  onClick,
  danger,
  children,
}: {
  label: string;
  onClick: () => void;
  danger?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`grid size-9 cursor-pointer place-items-center rounded-lg transition-colors ${
        danger
          ? "text-destructive hover:bg-destructive-soft"
          : "text-muted hover:bg-surface-3 hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}
