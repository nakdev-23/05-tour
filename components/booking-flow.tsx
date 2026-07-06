"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Users,
  Check,
  Tag,
  ShieldCheck,
  CreditCard,
  QrCode,
  Building2,
  CheckCircle2,
  Ticket,
  Compass,
  UserRound,
} from "lucide-react";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Counter } from "@/components/ui/counter";
import { Stepper } from "@/components/ui/stepper";
import { EmptyState } from "@/components/ui/empty-state";
import { CategoryIcon } from "@/components/category-icon";
import { useTours } from "@/lib/store/tours";
import { useBookings } from "@/lib/store/bookings";
import { useSession } from "@/lib/store/session";
import { useUI } from "@/lib/store/ui";
import { useHydrated } from "@/lib/use-hydrated";
import { computePrice } from "@/lib/pricing";
import { groupDiscountRate, PAYMENT_META } from "@/lib/data/constants";
import {
  formatTHB,
  formatDateMedium,
  durationLabel,
  bookingRef,
  uid,
  cn,
} from "@/lib/utils";
import type {
  Tour,
  TravelerInfo,
  PaymentMethod,
  Booking,
} from "@/lib/types";

const STEPS = ["รายละเอียดทริป", "ข้อมูลผู้เดินทาง", "ชำระเงิน"];

const PAYMENT_ICONS: Record<PaymentMethod, React.ReactNode> = {
  promptpay: <QrCode className="size-5" />,
  card: <CreditCard className="size-5" />,
  banktransfer: <Building2 className="size-5" />,
};

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const digits = (s: string) => s.replace(/\D/g, "");

export function BookingFlow({ id }: { id: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tours = useTours((s) => s.tours);
  const addBooking = useBookings((s) => s.addBooking);
  const sessionName = useSession((s) => s.name);
  const sessionEmail = useSession((s) => s.email);
  const toast = useUI((s) => s.toast);
  const hydrated = useHydrated();

  const tour = tours.find((t) => t.id === id);

  const [step, setStep] = React.useState(0);
  const [submitting, setSubmitting] = React.useState(false);
  const [confirmed, setConfirmed] = React.useState<Booking | null>(null);

  // Trip details
  const [date, setDate] = React.useState("");
  const [adults, setAdults] = React.useState(2);
  const [children, setChildren] = React.useState(0);
  const [addOnIds, setAddOnIds] = React.useState<string[]>([]);

  // Contact + travelers
  const [contactName, setContactName] = React.useState("");
  const [contactEmail, setContactEmail] = React.useState("");
  const [contactPhone, setContactPhone] = React.useState("");
  const [note, setNote] = React.useState("");
  const [travelerInfos, setTravelerInfos] = React.useState<TravelerInfo[]>([]);

  // Payment
  const [payment, setPayment] = React.useState<PaymentMethod>("promptpay");
  const [card, setCard] = React.useState({ number: "", name: "", expiry: "", cvv: "" });

  const [errors, setErrors] = React.useState<Record<string, string>>({});

  // Prefill from query + session once tour + hydration ready
  const initialized = React.useRef(false);
  React.useEffect(() => {
    if (!tour || initialized.current) return;
    initialized.current = true;
    const qDate = searchParams.get("date");
    const qTravelers = Number(searchParams.get("travelers"));
    const qAddons = searchParams.get("addons");
    setDate(qDate && tour.departureDates.includes(qDate) ? qDate : tour.departureDates[0]);
    if (qTravelers && qTravelers > 0) setAdults(Math.min(qTravelers, tour.groupSizeMax));
    if (qAddons) {
      const ids = qAddons.split(",").filter((a) => tour.addOns.some((x) => x.id === a));
      setAddOnIds(ids);
    }
    setContactName(sessionName);
    setContactEmail(sessionEmail);
  }, [tour, searchParams, sessionName, sessionEmail]);

  const travelers = adults + children;

  // Keep travelerInfos length in sync
  React.useEffect(() => {
    setTravelerInfos((prev) => {
      const next: TravelerInfo[] = [];
      for (let i = 0; i < travelers; i++) {
        const type: TravelerInfo["type"] = i < adults ? "adult" : "child";
        next.push(
          prev[i]
            ? { ...prev[i], type }
            : { fullName: "", nationalId: "", type },
        );
      }
      return next;
    });
  }, [travelers, adults]);

  if (!hydrated) {
    return (
      <Container className="py-16">
        <div className="mx-auto max-w-3xl space-y-4">
          <div className="h-10 animate-pulse rounded bg-surface-3" />
          <div className="h-64 animate-pulse rounded-2xl bg-surface-3" />
        </div>
      </Container>
    );
  }

  if (!tour) {
    return (
      <Container className="py-20">
        <EmptyState
          icon={Compass}
          title="ไม่พบแพ็กเกจที่ต้องการจอง"
          description="ลิงก์อาจไม่ถูกต้องหรือแพ็กเกจถูกนำออกแล้ว"
          action={
            <Link href="/tours">
              <Button>กลับไปเลือกทัวร์</Button>
            </Link>
          }
        />
      </Container>
    );
  }

  const selectedAddOns = tour.addOns.filter((a) => addOnIds.includes(a.id));
  const price = computePrice(tour.price, travelers, selectedAddOns);
  const discountRate = groupDiscountRate(travelers);

  const toggleAddOn = (aid: string) =>
    setAddOnIds((ids) =>
      ids.includes(aid) ? ids.filter((x) => x !== aid) : [...ids, aid],
    );

  const setTraveler = (i: number, patch: Partial<TravelerInfo>) =>
    setTravelerInfos((prev) =>
      prev.map((t, idx) => (idx === i ? { ...t, ...patch } : t)),
    );

  function validateStep(s: number): boolean {
    const e: Record<string, string> = {};
    if (s === 0) {
      if (!date) e.date = "กรุณาเลือกรอบการเดินทาง";
      if (travelers < 1) e.travelers = "ต้องมีผู้เดินทางอย่างน้อย 1 ท่าน";
      if (travelers > tour!.groupSizeMax)
        e.travelers = `รอบนี้รับได้สูงสุด ${tour!.groupSizeMax} ท่าน`;
    }
    if (s === 1) {
      if (contactName.trim().length < 2) e.contactName = "กรุณากรอกชื่อผู้ติดต่อ";
      if (!emailRe.test(contactEmail)) e.contactEmail = "อีเมลไม่ถูกต้อง";
      if (digits(contactPhone).length < 9)
        e.contactPhone = "กรุณากรอกเบอร์โทรให้ครบถ้วน";
      travelerInfos.forEach((t, i) => {
        if (t.fullName.trim().length < 2)
          e[`traveler-${i}`] = "กรุณากรอกชื่อ-นามสกุล";
        if (i === 0 && digits(t.nationalId).length !== 13)
          e[`travelerId-${i}`] = "เลขบัตรประชาชนต้องมี 13 หลัก";
        if (i !== 0 && t.nationalId && digits(t.nationalId).length !== 13)
          e[`travelerId-${i}`] = "เลขบัตรประชาชนต้องมี 13 หลัก";
      });
    }
    if (s === 2) {
      if (payment === "card") {
        if (digits(card.number).length !== 16) e.cardNumber = "หมายเลขบัตรต้องมี 16 หลัก";
        if (card.name.trim().length < 2) e.cardName = "กรุณากรอกชื่อบนบัตร";
        if (!/^\d{2}\/\d{2}$/.test(card.expiry)) e.cardExpiry = "รูปแบบ MM/YY";
        if (digits(card.cvv).length !== 3) e.cardCvv = "CVV 3 หลัก";
      }
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  const next = () => {
    if (!validateStep(step)) {
      toast({ tone: "error", title: "กรุณาตรวจสอบข้อมูล", description: "มีบางช่องที่ยังไม่ถูกต้อง" });
      return;
    }
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const back = () => {
    setStep((s) => Math.max(s - 1, 0));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submit = () => {
    if (!validateStep(2)) return;
    setSubmitting(true);
    setTimeout(() => {
      const booking: Booking = {
        id: uid("bk"),
        ref: bookingRef(),
        tourId: tour!.id,
        tourTitle: tour!.title,
        destination: tour!.destination,
        heroImage: tour!.heroImage,
        imageSeed: tour!.imageSeed,
        departureDate: date,
        travelers,
        adults,
        children,
        travelerInfos,
        contactName,
        contactEmail,
        contactPhone,
        note,
        addOnIds,
        addOnsSnapshot: selectedAddOns,
        unitPrice: tour!.price,
        addOnTotal: price.addOnTotal,
        subtotal: price.subtotal,
        discount: price.discount,
        tax: price.tax,
        total: price.total,
        paymentMethod: payment,
        status: payment === "promptpay" ? "confirmed" : "pending",
        createdAt: new Date().toISOString(),
        durationDays: tour!.durationDays,
        durationNights: tour!.durationNights,
      };
      addBooking(booking);
      setConfirmed(booking);
      setSubmitting(false);
      toast({ tone: "success", title: "จองสำเร็จ", description: `หมายเลขการจอง ${booking.ref}` });
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 900);
  };

  // ---- Confirmation screen ----
  if (confirmed) {
    return (
      <Container className="py-16">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto max-w-xl text-center"
        >
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.1 }}
            className="mx-auto grid size-16 place-items-center rounded-full bg-success-soft text-success"
          >
            <CheckCircle2 className="size-9" />
          </motion.span>
          <h1 className="mt-5 font-display text-3xl font-semibold text-ink">
            การจองสำเร็จ!
          </h1>
          <p className="mt-2 text-muted">
            เราได้ส่งรายละเอียดการจองไปที่ {confirmed.contactEmail} แล้ว
          </p>

          <div className="mt-6 rounded-2xl border border-border bg-surface p-6 text-left">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted">หมายเลขการจอง</span>
              <span className="tnum font-semibold text-ink">{confirmed.ref}</span>
            </div>
            <div className="my-4 border-t border-border" />
            <p className="font-display text-lg font-semibold text-ink">
              {confirmed.tourTitle}
            </p>
            <div className="mt-2 space-y-1.5 text-sm text-muted">
              <p className="flex items-center gap-2">
                <CalendarDays className="size-4 text-primary" />
                {formatDateMedium(confirmed.departureDate)} ·{" "}
                {durationLabel(confirmed.durationDays, confirmed.durationNights)}
              </p>
              <p className="flex items-center gap-2">
                <Users className="size-4 text-primary" />
                {confirmed.travelers} ท่าน
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
              <span className="font-medium text-ink">ยอดชำระ</span>
              <span className="tnum font-display text-xl font-semibold text-ink">
                {formatTHB(confirmed.total)}
              </span>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link href={`/bookings/${confirmed.id}`}>
              <Button className="w-full sm:w-auto">
                <Ticket className="size-4" />
                ดูวอเชอร์การเดินทาง
              </Button>
            </Link>
            <Link href="/bookings">
              <Button variant="outline" className="w-full sm:w-auto">
                ดูการจองทั้งหมด
              </Button>
            </Link>
          </div>
        </motion.div>
      </Container>
    );
  }

  return (
    <Container className="py-8 lg:py-12">
      <Link
        href={`/tours/${tour.id}`}
        className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-ink"
      >
        <ArrowLeft className="size-4" />
        กลับสู่รายละเอียดทัวร์
      </Link>

      <h1 className="mt-4 font-display text-3xl font-semibold text-ink">
        จองทริป
      </h1>

      <div className="mt-6">
        <Stepper steps={STEPS} current={step} />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        {/* Step content */}
        <div className="min-w-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              {step === 0 && (
                <div className="space-y-6">
                  <section className="rounded-2xl border border-border bg-surface p-6">
                    <h2 className="font-semibold text-ink">รอบการเดินทาง</h2>
                    <div className="mt-4 grid gap-2 sm:grid-cols-2">
                      {tour.departureDates.map((d) => (
                        <button
                          key={d}
                          onClick={() => setDate(d)}
                          className={cn(
                            "flex items-center gap-2.5 rounded-xl border p-3.5 text-left text-sm transition-colors",
                            date === d
                              ? "border-primary bg-primary-soft/60 text-ink"
                              : "border-border hover:bg-surface-2",
                          )}
                        >
                          <CalendarDays
                            className={cn(
                              "size-5",
                              date === d ? "text-primary" : "text-faint",
                            )}
                          />
                          <span className="font-medium">{formatDateMedium(d)}</span>
                          {date === d && (
                            <Check className="ml-auto size-4 text-primary" />
                          )}
                        </button>
                      ))}
                    </div>
                    {errors.date && (
                      <p className="mt-2 text-xs text-destructive">{errors.date}</p>
                    )}
                  </section>

                  <section className="rounded-2xl border border-border bg-surface p-6">
                    <h2 className="font-semibold text-ink">จำนวนผู้เดินทาง</h2>
                    <div className="mt-4 space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-ink">ผู้ใหญ่</p>
                          <p className="text-xs text-muted">อายุ 12 ปีขึ้นไป</p>
                        </div>
                        <Counter value={adults} onChange={setAdults} min={1} max={tour.groupSizeMax} ariaLabel="จำนวนผู้ใหญ่" />
                      </div>
                      <div className="flex items-center justify-between border-t border-border pt-4">
                        <div>
                          <p className="text-sm font-medium text-ink">เด็ก</p>
                          <p className="text-xs text-muted">อายุ 2–11 ปี</p>
                        </div>
                        <Counter value={children} onChange={setChildren} min={0} max={Math.max(0, tour.groupSizeMax - adults)} ariaLabel="จำนวนเด็ก" />
                      </div>
                    </div>
                    {errors.travelers && (
                      <p className="mt-3 text-xs text-destructive">{errors.travelers}</p>
                    )}
                    {discountRate > 0 && (
                      <p className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-success-soft px-3 py-1.5 text-xs font-medium text-success">
                        <Tag className="size-3.5" />
                        กรุ๊ป {travelers} ท่าน รับส่วนลด {Math.round(discountRate * 100)}%
                      </p>
                    )}
                  </section>

                  {tour.addOns.length > 0 && (
                    <section className="rounded-2xl border border-border bg-surface p-6">
                      <h2 className="font-semibold text-ink">บริการเสริม</h2>
                      <p className="text-sm text-muted">เลือกเพิ่มเพื่อทริปที่สมบูรณ์ยิ่งขึ้น (คิดต่อท่าน)</p>
                      <div className="mt-4 space-y-2">
                        {tour.addOns.map((a) => {
                          const checked = addOnIds.includes(a.id);
                          return (
                            <button
                              key={a.id}
                              onClick={() => toggleAddOn(a.id)}
                              className={cn(
                                "flex w-full items-start gap-3 rounded-xl border p-4 text-left transition-colors",
                                checked ? "border-primary bg-primary-soft/60" : "border-border hover:bg-surface-2",
                              )}
                            >
                              <span
                                className={cn(
                                  "mt-0.5 grid size-5 shrink-0 place-items-center rounded border",
                                  checked ? "border-primary bg-primary text-on-primary" : "border-border-strong bg-surface",
                                )}
                              >
                                {checked && <Check className="size-3.5" />}
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="flex items-center justify-between gap-2">
                                  <span className="text-sm font-medium text-ink">{a.label}</span>
                                  <span className="tnum shrink-0 text-sm font-semibold text-ink">+{formatTHB(a.price)}</span>
                                </span>
                                <span className="mt-0.5 block text-xs leading-snug text-muted">{a.description}</span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </section>
                  )}
                </div>
              )}

              {step === 1 && (
                <div className="space-y-6">
                  <section className="rounded-2xl border border-border bg-surface p-6">
                    <h2 className="font-semibold text-ink">ข้อมูลผู้ติดต่อ</h2>
                    <p className="text-sm text-muted">สำหรับยืนยันและติดต่อเรื่องการเดินทาง</p>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <Input
                        label="ชื่อผู้ติดต่อ"
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        error={errors.contactName}
                        wrapClassName="sm:col-span-2"
                      />
                      <Input
                        label="อีเมล"
                        type="email"
                        required
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        error={errors.contactEmail}
                        placeholder="you@example.com"
                      />
                      <Input
                        label="เบอร์โทรศัพท์"
                        required
                        inputMode="tel"
                        value={contactPhone}
                        onChange={(e) => setContactPhone(e.target.value)}
                        error={errors.contactPhone}
                        placeholder="08x-xxx-xxxx"
                      />
                    </div>
                  </section>

                  <section className="rounded-2xl border border-border bg-surface p-6">
                    <h2 className="font-semibold text-ink">รายชื่อผู้เดินทาง</h2>
                    <p className="text-sm text-muted">
                      กรอกชื่อให้ตรงกับบัตรประชาชน/พาสปอร์ต ({travelers} ท่าน)
                    </p>
                    <div className="mt-4 space-y-4">
                      {travelerInfos.map((t, i) => (
                        <div key={i} className="rounded-xl border border-border bg-surface-2 p-4">
                          <div className="mb-3 flex items-center gap-2">
                            <span className="grid size-7 place-items-center rounded-full bg-primary-soft text-xs font-semibold text-primary-strong">
                              {i + 1}
                            </span>
                            <span className="text-sm font-medium text-ink">
                              ผู้เดินทางคนที่ {i + 1}
                            </span>
                            <span className="rounded-full bg-surface px-2 py-0.5 text-xs text-muted">
                              {t.type === "adult" ? "ผู้ใหญ่" : "เด็ก"}
                            </span>
                          </div>
                          <div className="grid gap-4 sm:grid-cols-2">
                            <Input
                              label="ชื่อ-นามสกุล"
                              required
                              value={t.fullName}
                              onChange={(e) => setTraveler(i, { fullName: e.target.value })}
                              error={errors[`traveler-${i}`]}
                            />
                            <Input
                              label={i === 0 ? "เลขบัตรประชาชน" : "เลขบัตรประชาชน (ถ้ามี)"}
                              required={i === 0}
                              inputMode="numeric"
                              value={t.nationalId}
                              onChange={(e) => setTraveler(i, { nationalId: e.target.value })}
                              error={errors[`travelerId-${i}`]}
                              placeholder="x-xxxx-xxxxx-xx-x"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="rounded-2xl border border-border bg-surface p-6">
                    <Textarea
                      label="ความต้องการพิเศษ (ไม่บังคับ)"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="เช่น อาหารมังสวิรัติ, ต้องการเตียงเสริม, แพ้อาหารทะเล"
                    />
                  </section>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-6">
                  <section className="rounded-2xl border border-border bg-surface p-6">
                    <h2 className="font-semibold text-ink">เลือกวิธีชำระเงิน</h2>
                    <div className="mt-4 space-y-2">
                      {(Object.keys(PAYMENT_META) as PaymentMethod[]).map((m) => (
                        <button
                          key={m}
                          onClick={() => setPayment(m)}
                          className={cn(
                            "flex w-full items-center gap-3 rounded-xl border p-4 text-left transition-colors",
                            payment === m ? "border-primary bg-primary-soft/60" : "border-border hover:bg-surface-2",
                          )}
                        >
                          <span
                            className={cn(
                              "grid size-10 place-items-center rounded-lg",
                              payment === m ? "bg-primary text-on-primary" : "bg-surface-3 text-muted",
                            )}
                          >
                            {PAYMENT_ICONS[m]}
                          </span>
                          <span className="flex-1">
                            <span className="block text-sm font-medium text-ink">
                              {PAYMENT_META[m].label}
                            </span>
                            <span className="block text-xs text-muted">{PAYMENT_META[m].note}</span>
                          </span>
                          <span
                            className={cn(
                              "grid size-5 place-items-center rounded-full border",
                              payment === m ? "border-primary" : "border-border-strong",
                            )}
                          >
                            {payment === m && <span className="size-2.5 rounded-full bg-primary" />}
                          </span>
                        </button>
                      ))}
                    </div>

                    {payment === "card" && (
                      <div className="mt-5 grid gap-4 rounded-xl bg-surface-2 p-4 sm:grid-cols-2">
                        <Input
                          label="หมายเลขบัตร"
                          required
                          inputMode="numeric"
                          value={card.number}
                          onChange={(e) => setCard({ ...card, number: e.target.value })}
                          error={errors.cardNumber}
                          placeholder="0000 0000 0000 0000"
                          wrapClassName="sm:col-span-2"
                        />
                        <Input
                          label="ชื่อบนบัตร"
                          required
                          value={card.name}
                          onChange={(e) => setCard({ ...card, name: e.target.value })}
                          error={errors.cardName}
                          wrapClassName="sm:col-span-2"
                        />
                        <Input
                          label="วันหมดอายุ"
                          required
                          value={card.expiry}
                          onChange={(e) => setCard({ ...card, expiry: e.target.value })}
                          error={errors.cardExpiry}
                          placeholder="MM/YY"
                        />
                        <Input
                          label="CVV"
                          required
                          inputMode="numeric"
                          value={card.cvv}
                          onChange={(e) => setCard({ ...card, cvv: e.target.value })}
                          error={errors.cardCvv}
                          placeholder="123"
                        />
                      </div>
                    )}
                    {payment === "promptpay" && (
                      <div className="mt-5 flex items-center gap-4 rounded-xl bg-surface-2 p-4">
                        <span className="grid size-16 shrink-0 place-items-center rounded-lg border border-border bg-surface text-primary">
                          <QrCode className="size-9" />
                        </span>
                        <p className="text-sm text-muted">
                          หลังยืนยัน ระบบจะสร้าง QR พร้อมเพย์สำหรับชำระเงิน (จำลอง)
                          การจองจะได้รับการยืนยันทันที
                        </p>
                      </div>
                    )}
                  </section>

                  <section className="rounded-2xl border border-border bg-surface p-6">
                    <h2 className="font-semibold text-ink">ตรวจสอบก่อนยืนยัน</h2>
                    <dl className="mt-4 space-y-2.5 text-sm">
                      <Line label="แพ็กเกจ" value={tour.title} />
                      <Line label="รอบเดินทาง" value={formatDateMedium(date)} />
                      <Line
                        label="ผู้เดินทาง"
                        value={`${adults} ผู้ใหญ่${children ? ` · ${children} เด็ก` : ""}`}
                      />
                      <Line label="ผู้ติดต่อ" value={`${contactName} · ${contactPhone}`} />
                      {selectedAddOns.length > 0 && (
                        <Line label="บริการเสริม" value={selectedAddOns.map((a) => a.label).join(", ")} />
                      )}
                    </dl>
                    <label className="mt-4 flex items-start gap-2.5 rounded-lg bg-surface-2 p-3 text-xs text-muted">
                      <ShieldCheck className="size-4 shrink-0 text-primary" />
                      การกดยืนยันถือว่าคุณยอมรับเงื่อนไขการเดินทางและนโยบายการยกเลิก (ข้อมูลจำลองเพื่อการสาธิต)
                    </label>
                  </section>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Nav buttons */}
          <div className="mt-8 flex items-center justify-between">
            {step > 0 ? (
              <Button variant="outline" onClick={back}>
                <ArrowLeft className="size-4" />
                ย้อนกลับ
              </Button>
            ) : (
              <span />
            )}
            {step < STEPS.length - 1 ? (
              <Button onClick={next}>
                ถัดไป
                <ArrowRight className="size-4" />
              </Button>
            ) : (
              <Button variant="accent" onClick={submit} loading={submitting}>
                ยืนยันการจอง · {formatTHB(price.total)}
              </Button>
            )}
          </div>
        </div>

        {/* Summary sidebar */}
        <aside>
          <div className="sticky top-20 space-y-4">
            <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
              <div className="flex gap-3 border-b border-border p-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary-strong">
                  <CategoryIcon category={tour.category} className="size-6" />
                </span>
                <div className="min-w-0">
                  <p className="line-clamp-2 text-sm font-semibold leading-snug text-ink">
                    {tour.title}
                  </p>
                  <p className="mt-0.5 text-xs text-muted">{tour.destination}</p>
                </div>
              </div>
              <div className="space-y-1.5 p-4 text-sm">
                <Line label={`${formatTHB(tour.price)} × ${travelers}`} value={formatTHB(price.base)} />
                {price.addOnTotal > 0 && (
                  <Line label="บริการเสริม" value={formatTHB(price.addOnTotal)} />
                )}
                {price.discount > 0 && (
                  <Line label="ส่วนลดกรุ๊ป" value={`-${formatTHB(price.discount)}`} tone="success" />
                )}
                <Line label="ภาษี 7%" value={formatTHB(price.tax)} muted />
                <div className="mt-2 flex items-center justify-between border-t border-border pt-3">
                  <span className="font-semibold text-ink">ยอดรวม</span>
                  <span className="tnum font-display text-xl font-semibold text-ink">
                    {formatTHB(price.total)}
                  </span>
                </div>
              </div>
            </div>
            <p className="flex items-center gap-2 px-1 text-xs text-muted">
              <UserRound className="size-3.5" />
              จองในนาม {sessionName}
            </p>
          </div>
        </aside>
      </div>
    </Container>
  );
}

function Line({
  label,
  value,
  tone,
  muted,
}: {
  label: string;
  value: string;
  tone?: "success";
  muted?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className={cn("shrink-0", muted ? "text-muted" : "text-muted")}>{label}</span>
      <span
        className={cn(
          "text-right font-medium",
          tone === "success" ? "text-success" : "text-ink",
        )}
      >
        {value}
      </span>
    </div>
  );
}
