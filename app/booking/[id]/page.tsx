import { Suspense } from "react";
import type { Metadata } from "next";
import { BookingFlow } from "@/components/booking-flow";
import { Container } from "@/components/ui/container";

export const metadata: Metadata = {
  title: "จองทริป — Nakdev Tour",
};

export default async function BookingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <Suspense
      fallback={
        <Container className="py-16">
          <div className="mx-auto max-w-3xl space-y-4">
            <div className="h-10 animate-pulse rounded bg-surface-3" />
            <div className="h-64 animate-pulse rounded-2xl bg-surface-3" />
          </div>
        </Container>
      }
    >
      <BookingFlow id={id} />
    </Suspense>
  );
}
