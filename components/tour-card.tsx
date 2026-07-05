"use client";

import Link from "next/link";
import Image from "next/image";
import { MapPin, Clock, Star, Users } from "lucide-react";
import type { Tour } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { CategoryIcon } from "@/components/category-icon";
import { CATEGORY_META } from "@/lib/data/constants";
import { formatTHB, durationLabel, cn } from "@/lib/utils";

export function TourCard({ tour, priority }: { tour: Tour; priority?: boolean }) {
  const discounted = tour.originalPrice && tour.originalPrice > tour.price;
  return (
    <Link
      href={`/tours/${tour.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-surface-3">
        <Image
          src={tour.heroImage}
          alt={tour.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          priority={priority}
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex gap-2">
          <Badge tone="primary" className="bg-surface/90 backdrop-blur">
            <CategoryIcon category={tour.category} className="size-3" />
            {CATEGORY_META[tour.category].label}
          </Badge>
          {discounted && <Badge tone="accent">ลดพิเศษ</Badge>}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-1.5 text-xs text-muted">
          <MapPin className="size-3.5 text-primary" />
          <span>
            {tour.destination} · {tour.country}
          </span>
        </div>
        <h3 className="mt-1.5 line-clamp-2 font-display text-lg font-semibold leading-snug text-ink transition-colors group-hover:text-primary-strong">
          {tour.title}
        </h3>

        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3.5" />
            {durationLabel(tour.durationDays, tour.durationNights)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Users className="size-3.5" />
            สูงสุด {tour.groupSizeMax} ท่าน
          </span>
        </div>

        <div className="mt-auto flex items-end justify-between pt-4">
          <span className="inline-flex items-center gap-1.5 text-sm">
            <Star className="size-4 fill-[color:var(--gold)] text-[color:var(--gold)]" />
            <span className="font-semibold text-ink">{tour.rating.toFixed(1)}</span>
            <span className="text-faint">({tour.reviewCount})</span>
          </span>
          <div className="text-right">
            {discounted && (
              <span className="tnum block text-xs text-faint line-through">
                {formatTHB(tour.originalPrice!)}
              </span>
            )}
            <span className="tnum text-lg font-bold text-ink">
              {formatTHB(tour.price)}
            </span>
            <span className="block text-[11px] text-muted">ต่อท่าน</span>
          </div>
        </div>
      </div>
    </Link>
  );
}

export function TourCardWide({ tour }: { tour: Tour }) {
  const discounted = tour.originalPrice && tour.originalPrice > tour.price;
  return (
    <Link
      href={`/tours/${tour.id}`}
      className="group grid overflow-hidden rounded-2xl border border-border bg-surface shadow-sm transition-all duration-300 hover:shadow-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:grid-cols-[1.1fr_1fr]"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-surface-3 sm:aspect-auto">
        <Image
          src={tour.heroImage}
          alt={tour.title}
          fill
          sizes="(max-width: 640px) 100vw, 50vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-4 top-4 flex gap-2">
          <Badge tone="gold" className="bg-surface/90 backdrop-blur">
            แนะนำ
          </Badge>
          {discounted && <Badge tone="accent">ลดพิเศษ</Badge>}
        </div>
      </div>
      <div className="flex flex-col justify-center p-6 lg:p-8">
        <div className="flex items-center gap-2 text-xs font-medium text-primary">
          <CategoryIcon category={tour.category} className="size-4" />
          {CATEGORY_META[tour.category].label}
        </div>
        <h3 className="mt-2 font-display text-2xl font-semibold leading-tight text-ink group-hover:text-primary-strong">
          {tour.title}
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
          {tour.summary}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-soft">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="size-4 text-primary" />
            {tour.destination}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-4 text-primary" />
            {durationLabel(tour.durationDays, tour.durationNights)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Star className="size-4 fill-[color:var(--gold)] text-[color:var(--gold)]" />
            {tour.rating.toFixed(1)} ({tour.reviewCount})
          </span>
        </div>
        <div className="mt-5 flex items-end gap-2">
          <span className="text-xs text-muted">เริ่มต้น</span>
          <span className="tnum text-2xl font-bold text-ink">
            {formatTHB(tour.price)}
          </span>
          <span className={cn("text-xs text-muted")}>/ ท่าน</span>
        </div>
      </div>
    </Link>
  );
}
