"use client";

import * as React from "react";
import { PenLine, MessageSquare } from "lucide-react";
import { RatingStars, RatingInput } from "@/components/ui/rating";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Input, Textarea } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { useReviews } from "@/lib/store/reviews";
import { useSession } from "@/lib/store/session";
import { useUI } from "@/lib/store/ui";
import { useHydrated } from "@/lib/use-hydrated";
import { average, formatDateMedium, uid, toISODate } from "@/lib/utils";
import type { Review } from "@/lib/types";

export function ReviewsSection({ tourId }: { tourId: string }) {
  const allReviews = useReviews((s) => s.reviews);
  const addReview = useReviews((s) => s.addReview);
  const session = useSession((s) => ({ name: s.name }));
  const toast = useUI((s) => s.toast);
  const hydrated = useHydrated();

  const [open, setOpen] = React.useState(false);
  const [rating, setRating] = React.useState(5);
  const [title, setTitle] = React.useState("");
  const [body, setBody] = React.useState("");
  const [errors, setErrors] = React.useState<{ title?: string; body?: string }>({});
  const [visible, setVisible] = React.useState(4);

  const reviews = React.useMemo(
    () =>
      allReviews
        .filter((r) => r.tourId === tourId)
        .sort((a, b) => +new Date(b.date) - +new Date(a.date)),
    [allReviews, tourId],
  );

  const avg = average(reviews.map((r) => r.rating));
  const dist = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => r.rating === star).length,
  }));

  const submit = () => {
    const next: typeof errors = {};
    if (title.trim().length < 4) next.title = "กรุณาระบุหัวข้ออย่างน้อย 4 ตัวอักษร";
    if (body.trim().length < 10) next.body = "กรุณาเขียนรีวิวอย่างน้อย 10 ตัวอักษร";
    setErrors(next);
    if (Object.keys(next).length) return;

    const review: Review = {
      id: uid("rv"),
      tourId,
      author: session.name,
      avatarSeed: uid("av"),
      rating,
      date: toISODate(new Date()),
      title: title.trim(),
      body: body.trim(),
      travelStyle: "รีวิวจากผู้ใช้งาน",
    };
    addReview(review);
    toast({ tone: "success", title: "ขอบคุณสำหรับรีวิว", description: "รีวิวของคุณถูกเผยแพร่แล้ว" });
    setOpen(false);
    setTitle("");
    setBody("");
    setRating(5);
    setErrors({});
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-semibold text-ink">
          รีวิวจากผู้เดินทาง
        </h2>
        <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
          <PenLine className="size-4" />
          เขียนรีวิว
        </Button>
      </div>

      {!hydrated ? (
        <div className="mt-6 h-40 animate-pulse rounded-xl bg-surface-3" />
      ) : reviews.length === 0 ? (
        <EmptyState
          className="mt-6"
          icon={MessageSquare}
          title="ยังไม่มีรีวิว"
          description="เป็นคนแรกที่แบ่งปันประสบการณ์การเดินทางของคุณ"
          action={
            <Button variant="soft" onClick={() => setOpen(true)}>
              เขียนรีวิวแรก
            </Button>
          }
        />
      ) : (
        <>
          {/* Summary */}
          <div className="mt-6 grid gap-6 rounded-2xl border border-border bg-surface p-6 sm:grid-cols-[auto_1fr] sm:gap-10">
            <div className="flex flex-col items-center justify-center border-b border-border pb-5 text-center sm:border-b-0 sm:border-r sm:pb-0 sm:pr-10">
              <span className="tnum font-display text-5xl font-semibold text-ink">
                {avg.toFixed(1)}
              </span>
              <RatingStars value={avg} size={18} className="mt-2" />
              <span className="mt-1.5 text-sm text-muted">
                {reviews.length} รีวิว
              </span>
            </div>
            <div className="flex flex-col justify-center gap-1.5">
              {dist.map((d) => {
                const pct = reviews.length ? (d.count / reviews.length) * 100 : 0;
                return (
                  <div key={d.star} className="flex items-center gap-3 text-sm">
                    <span className="w-3 text-right text-muted tnum">{d.star}</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-3">
                      <div
                        className="h-full rounded-full bg-[color:var(--gold)]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-8 text-right text-faint tnum">{d.count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* List */}
          <ul className="mt-6 space-y-4">
            {reviews.slice(0, visible).map((r) => (
              <li key={r.id} className="rounded-xl border border-border bg-surface p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="grid size-10 place-items-center rounded-full bg-primary-soft font-semibold text-primary-strong">
                      {r.author.charAt(0)}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-ink">{r.author}</p>
                      <p className="text-xs text-muted">
                        {r.travelStyle} · {formatDateMedium(r.date)}
                      </p>
                    </div>
                  </div>
                  <RatingStars value={r.rating} />
                </div>
                <h3 className="mt-3 font-semibold text-ink">{r.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{r.body}</p>
              </li>
            ))}
          </ul>

          {visible < reviews.length && (
            <div className="mt-6 text-center">
              <Button variant="outline" onClick={() => setVisible((v) => v + 4)}>
                ดูรีวิวเพิ่มเติม ({reviews.length - visible})
              </Button>
            </div>
          )}
        </>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="เขียนรีวิว"
        description="แบ่งปันประสบการณ์ของคุณให้นักเดินทางคนอื่น"
      >
        <div className="space-y-4">
          <div>
            <span className="text-sm font-medium text-ink-soft">ให้คะแนน</span>
            <div className="mt-1.5">
              <RatingInput value={rating} onChange={setRating} />
            </div>
          </div>
          <Input
            label="หัวข้อรีวิว"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            error={errors.title}
            placeholder="เช่น ทริปที่คุ้มค่าเกินราคา"
          />
          <Textarea
            label="รายละเอียด"
            required
            value={body}
            onChange={(e) => setBody(e.target.value)}
            error={errors.body}
            placeholder="เล่าถึงสิ่งที่คุณประทับใจ ที่พัก อาหาร ไกด์ ฯลฯ"
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              ยกเลิก
            </Button>
            <Button onClick={submit}>เผยแพร่รีวิว</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
