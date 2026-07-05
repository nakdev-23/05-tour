import type { Metadata } from "next";
import { TourDetail } from "@/components/tour-detail";
import { getTourById } from "@/lib/data/tours";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const tour = getTourById(id);
  if (!tour) return { title: "ไม่พบแพ็กเกจ — Wanderlist" };
  return {
    title: `${tour.title} — Wanderlist`,
    description: tour.summary,
  };
}

export function generateStaticParams() {
  return [];
}

export default async function TourDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <TourDetail id={id} />;
}
