"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ShieldCheck,
  Headphones,
  BadgePercent,
  Star,
  Quote,
  MapPinned,
} from "lucide-react";
import { Container } from "@/components/ui/container";
import { SearchBar } from "@/components/search-bar";
import { TourCard, TourCardWide } from "@/components/tour-card";
import { TourGridSkeleton } from "@/components/tour-card-skeleton";
import { CategoryIcon } from "@/components/category-icon";
import { RatingStars } from "@/components/ui/rating";
import { useTours } from "@/lib/store/tours";
import { useHydrated } from "@/lib/use-hydrated";
import { CATEGORY_META } from "@/lib/data/constants";
import { REVIEWS } from "@/lib/data/reviews";
import type { Category } from "@/lib/types";

const CATEGORY_ORDER: Category[] = ["beach", "mountain", "city", "culture"];
// Real category imagery via LoremFlickr, keyword-matched per category.
const CATEGORY_IMG: Record<Category, string> = {
  beach: "beach,tropical,sea",
  mountain: "mountain,nature,landscape",
  city: "city,skyline,street",
  culture: "temple,heritage,culture",
};
const CATEGORY_LOCK: Record<Category, number> = {
  beach: 320,
  mountain: 210,
  city: 430,
  culture: 650,
};

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0 },
};

export default function HomePage() {
  const tours = useTours((s) => s.tours);
  const hydrated = useHydrated();

  const active = tours.filter((t) => t.active);
  const featured = active.filter((t) => t.featured).slice(0, 5);
  const popular = [...active].sort((a, b) => b.rating - a.rating).slice(0, 6);
  const testimonials = REVIEWS.filter((r) => r.rating === 5).slice(0, 3);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="https://loremflickr.com/1920/1200/thailand,beach,mountain?lock=7"
            alt="วิวทะเลและภูเขาปลายทางท่องเที่ยว"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,oklch(0.2_0.05_240/0.55)_0%,oklch(0.18_0.05_240/0.35)_40%,oklch(0.15_0.04_240/0.72)_100%)]" />
        </div>

        <Container className="relative py-20 sm:py-28 lg:py-32">
          <motion.div
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.08 } } }}
            className="max-w-2xl"
          >
            <motion.span
              variants={fadeUp}
              className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-sm font-medium text-white backdrop-blur"
            >
              <MapPinned className="size-4" />
              กว่า {active.length} แพ็กเกจคัดสรรทั่วไทยและต่างประเทศ
            </motion.span>
            <motion.h1
              variants={fadeUp}
              className="mt-5 font-display text-4xl font-semibold leading-[1.08] text-white sm:text-5xl lg:text-6xl"
            >
              ออกเดินทางสู่เรื่องราว
              <br />
              ที่คุณจะไม่มีวันลืม
            </motion.h1>
            <motion.p
              variants={fadeUp}
              className="mt-5 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg"
            >
              วางแผนทริปในฝันได้ง่ายในไม่กี่คลิก
              เลือกแพ็กเกจพร้อมกำหนดการวันต่อวัน ที่พักคุณภาพ และไกด์มืออาชีพ
              ดูแลคุณตลอดการเดินทาง
            </motion.p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="mt-10 max-w-4xl"
          >
            <SearchBar />
          </motion.div>
        </Container>
      </section>

      {/* Categories */}
      <section className="py-16 sm:py-20">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <h2 className="font-display text-3xl font-semibold text-ink">
                เลือกทริปตามสไตล์ของคุณ
              </h2>
              <p className="mt-2 text-muted">
                ไม่ว่าจะทะเลใส ภูเขาหมอก เมืองสีสัน หรือมนต์เสน่ห์วัฒนธรรม
                เรามีทริปที่ใช่สำหรับคุณ
              </p>
            </div>
            <Link
              href="/tours"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary-strong"
            >
              ดูทัวร์ทั้งหมด
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORY_ORDER.map((cat, i) => {
              const meta = CATEGORY_META[cat];
              const count = active.filter((t) => t.category === cat).length;
              return (
                <Link
                  key={cat}
                  href={`/tours?category=${cat}`}
                  className={`group relative overflow-hidden rounded-2xl border border-border ${
                    i === 0 ? "sm:col-span-2 lg:col-span-1" : ""
                  }`}
                >
                  <div className="relative aspect-[5/4]">
                    <Image
                      src={`https://loremflickr.com/600/500/${CATEGORY_IMG[cat]}?lock=${CATEGORY_LOCK[cat]}`}
                      alt={meta.label}
                      fill
                      sizes="(max-width: 640px) 100vw, 25vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_30%,oklch(0.18_0.05_240/0.85))]" />
                    <div className="absolute inset-x-0 bottom-0 p-4">
                      <span className="grid size-9 place-items-center rounded-lg bg-white/15 text-white backdrop-blur">
                        <CategoryIcon category={cat} className="size-5" />
                      </span>
                      <h3 className="mt-2.5 font-display text-lg font-semibold text-white">
                        {meta.label}
                      </h3>
                      <p className="text-xs text-white/80">{count} แพ็กเกจ</p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </Container>
      </section>

      {/* Featured — magazine layout */}
      <section className="py-4 sm:py-8">
        <Container>
          <div className="mb-8 flex items-end justify-between gap-4">
            <h2 className="font-display text-3xl font-semibold text-ink">
              แพ็กเกจแนะนำประจำฤดูกาล
            </h2>
          </div>

          {!hydrated ? (
            <TourGridSkeleton count={3} />
          ) : (
            <div className="space-y-6">
              {featured[0] && <TourCardWide tour={featured[0]} />}
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {featured.slice(1, 5).map((tour) => (
                  <TourCard key={tour.id} tour={tour} />
                ))}
              </div>
            </div>
          )}
        </Container>
      </section>

      {/* Why us band */}
      <section className="py-16 sm:py-20">
        <Container>
          <div className="rounded-3xl bg-surface-2 px-6 py-10 sm:px-10 sm:py-12">
            <div className="grid gap-8 sm:grid-cols-3">
              {[
                {
                  icon: BadgePercent,
                  title: "ราคาคุ้มค่าโปร่งใส",
                  desc: "แจกแจงราคาชัดเจน ไม่มีค่าใช้จ่ายแอบแฝง พร้อมส่วนลดกรุ๊ปใหญ่",
                },
                {
                  icon: ShieldCheck,
                  title: "เดินทางอุ่นใจ",
                  desc: "ที่พักและพาหนะผ่านการคัดเลือก พร้อมประกันการเดินทางให้เลือก",
                },
                {
                  icon: Headphones,
                  title: "ดูแลตลอด 24 ชม.",
                  desc: "ทีมงานคนไทยพร้อมช่วยเหลือทุกขั้นตอน ตั้งแต่จองจนถึงวันกลับ",
                },
              ].map((item) => (
                <div key={item.title} className="flex gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-surface text-primary shadow-sm">
                    <item.icon className="size-5" />
                  </span>
                  <div>
                    <h3 className="font-semibold text-ink">{item.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* Popular */}
      <section className="pb-4">
        <Container>
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl font-semibold text-ink">
                ยอดนิยมจากนักเดินทาง
              </h2>
              <p className="mt-2 text-muted">
                แพ็กเกจที่ได้รับคะแนนรีวิวสูงสุดในตอนนี้
              </p>
            </div>
            <Link
              href="/tours?sort=rating"
              className="hidden items-center gap-1.5 text-sm font-medium text-primary hover:text-primary-strong sm:inline-flex"
            >
              ดูทั้งหมด
              <ArrowRight className="size-4" />
            </Link>
          </div>
          {!hydrated ? (
            <TourGridSkeleton count={6} />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {popular.map((tour) => (
                <TourCard key={tour.id} tour={tour} />
              ))}
            </div>
          )}
        </Container>
      </section>

      {/* Testimonials */}
      <section className="py-16 sm:py-20">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-primary">
              <Star className="size-4 fill-[color:var(--gold)] text-[color:var(--gold)]" />
              เฉลี่ย 4.7 จาก 5 ดาว
            </span>
            <h2 className="mt-3 font-display text-3xl font-semibold text-ink">
              เสียงจริงจากผู้ที่ร่วมเดินทางกับเรา
            </h2>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {testimonials.map((r) => (
              <figure
                key={r.id}
                className="flex flex-col rounded-2xl border border-border bg-surface p-6 shadow-sm"
              >
                <Quote className="size-7 text-primary-soft" aria-hidden />
                <RatingStars value={r.rating} className="mt-3" />
                <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-ink-soft">
                  &ldquo;{r.body}&rdquo;
                </blockquote>
                <figcaption className="mt-5 flex items-center gap-3 border-t border-border pt-4">
                  <span className="grid size-10 place-items-center rounded-full bg-primary-soft font-semibold text-primary-strong">
                    {r.author.charAt(0)}
                  </span>
                  <span>
                    <span className="block text-sm font-medium text-ink">
                      {r.author}
                    </span>
                    <span className="block text-xs text-muted">
                      {r.travelStyle}
                    </span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </Container>
      </section>

      {/* CTA */}
      <section className="pb-8">
        <Container>
          <div className="relative overflow-hidden rounded-3xl">
            <Image
              src="https://loremflickr.com/1600/700/thailand,travel,landmark?lock=42"
              alt=""
              fill
              sizes="100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-[linear-gradient(120deg,oklch(0.35_0.1_240/0.92),oklch(0.3_0.09_235/0.7))]" />
            <div className="relative flex flex-col items-start gap-6 px-8 py-14 sm:px-14 sm:py-16 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-xl">
                <h2 className="font-display text-3xl font-semibold text-white sm:text-4xl">
                  พร้อมออกเดินทางแล้วหรือยัง?
                </h2>
                <p className="mt-3 text-white/85">
                  เลือกแพ็กเกจที่ใช่ แล้วปล่อยให้เราจัดการทุกรายละเอียดให้คุณ
                </p>
              </div>
              <Link
                href="/tours"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-7 py-4 text-sm font-semibold text-primary-strong shadow-lg transition-transform hover:scale-[1.02] active:scale-95"
              >
                เริ่มค้นหาทริป
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
