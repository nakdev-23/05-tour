"use client";

import * as React from "react";
import Link from "next/link";
import {
  MapPin,
  Clock,
  Users,
  Star,
  Check,
  X,
  ChevronRight,
  CalendarRange,
  Compass,
  Sparkles,
} from "lucide-react";
import { Container } from "@/components/ui/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Gallery } from "@/components/gallery";
import { ItineraryTimeline } from "@/components/itinerary-timeline";
import { ReviewsSection } from "@/components/reviews-section";
import { BookingWidget } from "@/components/booking-widget";
import { CategoryIcon } from "@/components/category-icon";
import { useTours } from "@/lib/store/tours";
import { useHydrated } from "@/lib/use-hydrated";
import { CATEGORY_META, REGION_META } from "@/lib/data/constants";
import {
  formatTHB,
  durationLabel,
  formatDateMedium,
  cn,
} from "@/lib/utils";

function DetailSkeleton() {
  return (
    <Container className="py-8">
      <div className="h-[26rem] animate-pulse rounded-2xl bg-surface-3" />
      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <div className="h-8 w-2/3 animate-pulse rounded bg-surface-3" />
          <div className="h-4 w-full animate-pulse rounded bg-surface-3" />
          <div className="h-4 w-5/6 animate-pulse rounded bg-surface-3" />
        </div>
        <div className="h-80 animate-pulse rounded-2xl bg-surface-3" />
      </div>
    </Container>
  );
}

export function TourDetail({ id }: { id: string }) {
  const tours = useTours((s) => s.tours);
  const hydrated = useHydrated();
  const widgetRef = React.useRef<HTMLDivElement>(null);

  const tour = tours.find((t) => t.id === id);

  if (!hydrated) return <DetailSkeleton />;

  if (!tour) {
    return (
      <Container className="py-20">
        <EmptyState
          icon={Compass}
          title="ไม่พบแพ็กเกจนี้"
          description="แพ็กเกจอาจถูกนำออกหรือลิงก์ไม่ถูกต้อง ลองสำรวจแพ็กเกจอื่นของเรา"
          action={
            <Link href="/tours">
              <Button>ดูทัวร์ทั้งหมด</Button>
            </Link>
          }
        />
      </Container>
    );
  }

  const scrollToWidget = () =>
    widgetRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });

  const overviewItems = [
    {
      icon: Clock,
      label: "ระยะเวลา",
      value: durationLabel(tour.durationDays, tour.durationNights),
    },
    { icon: Users, label: "ขนาดกรุ๊ป", value: `สูงสุด ${tour.groupSizeMax} ท่าน` },
    {
      icon: CalendarRange,
      label: "รอบเดินทาง",
      value: `${tour.departureDates.length} รอบ`,
    },
    {
      icon: MapPin,
      label: "จุดเริ่มต้น",
      value: tour.startPoint,
    },
  ];

  return (
    <div className="pb-28 lg:pb-16">
      <Container className="py-6">
        {/* Breadcrumb */}
        <nav
          className="flex flex-wrap items-center gap-1 text-sm text-muted"
          aria-label="เส้นทาง"
        >
          <Link href="/" className="hover:text-ink">
            หน้าแรก
          </Link>
          <ChevronRight className="size-4 text-faint" />
          <Link href="/tours" className="hover:text-ink">
            ทัวร์ทั้งหมด
          </Link>
          <ChevronRight className="size-4 text-faint" />
          <span className="truncate text-ink">{tour.destination}</span>
        </nav>

        {/* Title */}
        <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="primary">
                <CategoryIcon category={tour.category} className="size-3" />
                {CATEGORY_META[tour.category].label}
              </Badge>
              <Badge tone="muted">{REGION_META[tour.region]}</Badge>
              {tour.featured && <Badge tone="gold">แนะนำ</Badge>}
            </div>
            <h1 className="mt-3 font-display text-3xl font-semibold leading-tight text-ink sm:text-4xl">
              {tour.title}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-4 text-primary" />
                {tour.destination} · {tour.country}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Star className="size-4 fill-[color:var(--gold)] text-[color:var(--gold)]" />
                <span className="font-semibold text-ink">
                  {tour.rating.toFixed(1)}
                </span>
                ({tour.reviewCount} รีวิว)
              </span>
            </div>
          </div>
        </div>

        {/* Gallery */}
        <div className="mt-6">
          <Gallery images={tour.gallery} title={tour.title} />
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_360px]">
          {/* Main content */}
          <div className="min-w-0 space-y-12">
            {/* Overview */}
            <section>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {overviewItems.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl border border-border bg-surface p-4"
                  >
                    <item.icon className="size-5 text-primary" aria-hidden />
                    <p className="mt-2 text-xs text-muted">{item.label}</p>
                    <p className="mt-0.5 text-sm font-semibold text-ink">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
              <p className="mt-6 leading-relaxed text-ink-soft">
                {tour.description}
              </p>
            </section>

            {/* Highlights */}
            <section>
              <h2 className="flex items-center gap-2 font-display text-2xl font-semibold text-ink">
                <Sparkles className="size-5 text-accent" />
                ไฮไลต์ของทริป
              </h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {tour.highlights.map((h, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 rounded-xl bg-surface-2 p-4 text-sm text-ink-soft"
                  >
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary-soft text-primary-strong">
                      <Check className="size-3.5" />
                    </span>
                    {h}
                  </li>
                ))}
              </ul>
            </section>

            {/* Itinerary */}
            <section>
              <h2 className="font-display text-2xl font-semibold text-ink">
                กำหนดการเดินทาง
              </h2>
              <p className="mt-1.5 text-sm text-muted">
                รายละเอียดแบบวันต่อวัน · แตะเพื่อดูรายละเอียดแต่ละวัน
              </p>
              <div className="mt-6">
                <ItineraryTimeline days={tour.itinerary} />
              </div>
            </section>

            {/* Inclusions / Exclusions */}
            <section className="grid gap-6 sm:grid-cols-2">
              <div className="rounded-2xl border border-border bg-surface p-6">
                <h3 className="flex items-center gap-2 font-semibold text-ink">
                  <span className="grid size-7 place-items-center rounded-full bg-success-soft text-success">
                    <Check className="size-4" />
                  </span>
                  ราคานี้รวม
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {tour.inclusions.map((inc, i) => (
                    <li key={i} className="flex gap-2.5 text-sm text-ink-soft">
                      <Check className="mt-0.5 size-4 shrink-0 text-success" />
                      {inc}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-border bg-surface p-6">
                <h3 className="flex items-center gap-2 font-semibold text-ink">
                  <span className="grid size-7 place-items-center rounded-full bg-destructive-soft text-destructive">
                    <X className="size-4" />
                  </span>
                  ราคานี้ไม่รวม
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {tour.exclusions.map((exc, i) => (
                    <li key={i} className="flex gap-2.5 text-sm text-ink-soft">
                      <X className="mt-0.5 size-4 shrink-0 text-faint" />
                      {exc}
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Departure dates */}
            <section>
              <h2 className="font-display text-2xl font-semibold text-ink">
                รอบการเดินทางที่เปิดจอง
              </h2>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {tour.departureDates.map((d) => (
                  <span
                    key={d}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 py-2 text-sm text-ink-soft"
                  >
                    <CalendarRange className="size-4 text-primary" />
                    {formatDateMedium(d)}
                  </span>
                ))}
              </div>
            </section>

            {/* Booking widget (mobile inline) */}
            <section ref={widgetRef} className="lg:hidden">
              <h2 className="mb-4 font-display text-2xl font-semibold text-ink">
                วางแผนและจอง
              </h2>
              <BookingWidget tour={tour} />
            </section>

            {/* Reviews */}
            <section>
              <ReviewsSection tourId={tour.id} />
            </section>
          </div>

          {/* Sidebar (desktop) */}
          <aside className="hidden lg:block">
            <div className="sticky top-20">
              <BookingWidget tour={tour} />
            </div>
          </aside>
        </div>
      </Container>

      {/* Mobile sticky bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-[color:var(--surface)]/95 p-3 backdrop-blur lg:hidden">
        <Container className="flex items-center justify-between gap-4 px-4">
          <div>
            <p className="text-xs text-muted">เริ่มต้น</p>
            <p className="tnum font-display text-xl font-semibold text-ink">
              {formatTHB(tour.price)}
              <span className="ml-1 text-xs font-normal text-muted">/ ท่าน</span>
            </p>
          </div>
          <button
            onClick={scrollToWidget}
            className={cn(
              "inline-flex h-12 items-center gap-2 rounded-xl bg-accent px-6 text-sm font-semibold text-on-accent shadow-sm transition-colors hover:bg-accent-strong active:scale-95",
            )}
          >
            จองทริปนี้
            <ChevronRight className="size-4" />
          </button>
        </Container>
      </div>
    </div>
  );
}
