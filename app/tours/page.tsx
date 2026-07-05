import { Suspense } from "react";
import type { Metadata } from "next";
import { ToursListing } from "@/components/tours-listing";
import { TourGridSkeleton } from "@/components/tour-card-skeleton";
import { Container } from "@/components/ui/container";

export const metadata: Metadata = {
  title: "ทัวร์ทั้งหมด — Nakdev Tour",
  description: "เลือกจากแพ็กเกจทัวร์คุณภาพทั่วไทยและต่างประเทศ พร้อมตัวกรองและการจัดเรียง",
};

export default function ToursPage() {
  return (
    <Suspense
      fallback={
        <Container className="py-16">
          <TourGridSkeleton count={6} />
        </Container>
      }
    >
      <ToursListing />
    </Suspense>
  );
}
