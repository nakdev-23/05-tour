"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { SlidersHorizontal, Search, MapPin, Compass } from "lucide-react";
import { Container } from "@/components/ui/container";
import { TourCard } from "@/components/tour-card";
import { TourGridSkeleton } from "@/components/tour-card-skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import {
  ToursFilter,
  filterTours,
  emptyFilters,
  type FilterState,
} from "@/components/tours-filter";
import { useTours } from "@/lib/store/tours";
import { useHydrated } from "@/lib/use-hydrated";
import { SORT_OPTIONS, type SortId } from "@/lib/data/constants";
import type { Category, Tour } from "@/lib/types";

const PAGE_SIZE = 9;

function sortTours(tours: Tour[], sort: SortId): Tour[] {
  const copy = [...tours];
  switch (sort) {
    case "price-asc":
      return copy.sort((a, b) => a.price - b.price);
    case "price-desc":
      return copy.sort((a, b) => b.price - a.price);
    case "rating":
      return copy.sort((a, b) => b.rating - a.rating);
    case "duration":
      return copy.sort((a, b) => a.durationDays - b.durationDays);
    default:
      return copy.sort(
        (a, b) => Number(b.featured) - Number(a.featured) || b.rating - a.rating,
      );
  }
}

export function ToursListing() {
  const searchParams = useSearchParams();
  const tours = useTours((s) => s.tours);
  const hydrated = useHydrated();

  const initialCategory = searchParams.get("category") as Category | null;
  const initialSort = (searchParams.get("sort") as SortId) || "recommended";
  const query = searchParams.get("q") ?? "";
  const travelers = searchParams.get("travelers");

  const [filters, setFilters] = React.useState<FilterState>(() => ({
    ...emptyFilters,
    categories:
      initialCategory && ["beach", "mountain", "city", "culture"].includes(initialCategory)
        ? [initialCategory]
        : [],
  }));
  const [sort, setSort] = React.useState<SortId>(initialSort);
  const [page, setPage] = React.useState(1);
  const [mobileFilterOpen, setMobileFilterOpen] = React.useState(false);

  // Re-sync when navigating with new params (e.g. from footer links)
  React.useEffect(() => {
    setFilters((f) => ({
      ...f,
      categories:
        initialCategory && ["beach", "mountain", "city", "culture"].includes(initialCategory)
          ? [initialCategory]
          : f.categories,
    }));
    setSort(initialSort);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCategory, initialSort]);

  React.useEffect(() => setPage(1), [filters, sort, query]);

  const active = tours.filter((t) => t.active);
  const byQuery = query
    ? active.filter((t) => {
        const q = query.toLowerCase();
        return (
          t.title.toLowerCase().includes(q) ||
          t.destination.toLowerCase().includes(q) ||
          t.country.toLowerCase().includes(q)
        );
      })
    : active;

  const filtered = sortTours(filterTours(byQuery, filters), sort);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paged = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  return (
    <div className="pb-20">
      {/* Page header */}
      <div className="border-b border-border bg-surface-2">
        <Container className="py-10 sm:py-12">
          <div className="flex items-center gap-2 text-sm text-primary">
            <Compass className="size-4" />
            สำรวจแพ็กเกจ
          </div>
          <h1 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">
            {query ? `ผลการค้นหา “${query}”` : "ทัวร์และแพ็กเกจทั้งหมด"}
          </h1>
          <p className="mt-2 max-w-2xl text-muted">
            {query
              ? "แพ็กเกจที่ตรงกับคำค้นหาของคุณ ปรับตัวกรองเพื่อค้นหาทริปที่ใช่"
              : "เลือกจากแพ็กเกจคุณภาพที่คัดสรรมาอย่างดี พร้อมกำหนดการวันต่อวันและรีวิวจริง"}
          </p>
          {travelers && (
            <p className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-surface px-3 py-1.5 text-sm text-ink-soft">
              <MapPin className="size-4 text-primary" />
              วางแผนสำหรับ {travelers} ท่าน
            </p>
          )}
        </Container>
      </div>

      <Container className="pt-8">
        <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
          {/* Sidebar filters (desktop) */}
          <aside className="hidden lg:block">
            <div className="sticky top-20 rounded-xl border border-border bg-surface p-5">
              <ToursFilter value={filters} onChange={setFilters} />
            </div>
          </aside>

          {/* Results */}
          <div>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted">
                {hydrated ? (
                  <>
                    พบ{" "}
                    <span className="font-semibold text-ink">
                      {filtered.length}
                    </span>{" "}
                    แพ็กเกจ
                  </>
                ) : (
                  "กำลังโหลด…"
                )}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="lg:hidden"
                  onClick={() => setMobileFilterOpen(true)}
                >
                  <SlidersHorizontal className="size-4" />
                  ตัวกรอง
                </Button>
                <label className="flex items-center gap-2 text-sm text-muted">
                  <span className="hidden sm:inline">เรียงตาม</span>
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value as SortId)}
                    aria-label="เรียงลำดับผลลัพธ์"
                    className="h-9 cursor-pointer rounded-lg border border-border-strong bg-surface pl-3 pr-8 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    {SORT_OPTIONS.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            {!hydrated ? (
              <TourGridSkeleton count={6} />
            ) : filtered.length === 0 ? (
              <EmptyState
                icon={Search}
                title="ไม่พบแพ็กเกจที่ตรงกับเงื่อนไข"
                description="ลองปรับตัวกรองหรือล้างเงื่อนไขเพื่อดูแพ็กเกจทั้งหมดอีกครั้ง"
                action={
                  <Button variant="soft" onClick={() => setFilters(emptyFilters)}>
                    ล้างตัวกรองทั้งหมด
                  </Button>
                }
              />
            ) : (
              <>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {paged.map((tour, i) => (
                    <TourCard key={tour.id} tour={tour} priority={i < 3} />
                  ))}
                </div>

                {totalPages > 1 && (
                  <nav
                    className="mt-10 flex items-center justify-center gap-2"
                    aria-label="เปลี่ยนหน้า"
                  >
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={currentPage === 1}
                      onClick={() => setPage((p) => p - 1)}
                    >
                      ก่อนหน้า
                    </Button>
                    {Array.from({ length: totalPages }).map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setPage(i + 1)}
                        aria-current={currentPage === i + 1 ? "page" : undefined}
                        className={`size-9 cursor-pointer rounded-lg text-sm font-medium transition-colors ${
                          currentPage === i + 1
                            ? "bg-primary text-on-primary"
                            : "border border-border-strong text-ink-soft hover:bg-surface-2"
                        }`}
                      >
                        {i + 1}
                      </button>
                    ))}
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={currentPage === totalPages}
                      onClick={() => setPage((p) => p + 1)}
                    >
                      ถัดไป
                    </Button>
                  </nav>
                )}
              </>
            )}
          </div>
        </div>
      </Container>

      {/* Mobile filter drawer */}
      <Modal
        open={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        title="ตัวกรอง"
        size="sm"
      >
        <ToursFilter value={filters} onChange={setFilters} />
        <div className="mt-6 flex gap-3">
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => setFilters(emptyFilters)}
          >
            ล้างทั้งหมด
          </Button>
          <Button className="flex-1" onClick={() => setMobileFilterOpen(false)}>
            ดู {filtered.length} แพ็กเกจ
          </Button>
        </div>
      </Modal>
    </div>
  );
}
