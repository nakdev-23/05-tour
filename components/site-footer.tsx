import Link from "next/link";
import { Mail, Phone, MapPin } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Brand } from "@/components/brand";
import { CATEGORY_META } from "@/lib/data/constants";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border bg-surface">
      <Container className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-1">
          <Brand />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
            ผู้ช่วยวางแผนการเดินทางที่คัดสรรแพ็กเกจทัวร์คุณภาพทั่วไทยและต่างประเทศ
            เพื่อทุกทริปที่คุ้มค่าและน่าจดจำ
          </p>
        </div>

        <nav aria-label="สำรวจ">
          <h3 className="text-sm font-semibold text-ink">สำรวจปลายทาง</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {Object.entries(CATEGORY_META).map(([key, meta]) => (
              <li key={key}>
                <Link
                  href={`/tours?category=${key}`}
                  className="text-muted transition-colors hover:text-ink"
                >
                  {meta.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="บริการ">
          <h3 className="text-sm font-semibold text-ink">บริการ</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link href="/tours" className="text-muted transition-colors hover:text-ink">
                ทัวร์ทั้งหมด
              </Link>
            </li>
            <li>
              <Link href="/bookings" className="text-muted transition-colors hover:text-ink">
                ติดตามการจอง
              </Link>
            </li>
            <li>
              <Link href="/admin" className="text-muted transition-colors hover:text-ink">
                แผงผู้ดูแล
              </Link>
            </li>
          </ul>
        </nav>

        <div>
          <h3 className="text-sm font-semibold text-ink">ติดต่อเรา</h3>
          <ul className="mt-4 space-y-3 text-sm text-muted">
            <li className="flex items-center gap-2.5">
              <Phone className="size-4 shrink-0 text-primary" />
              <span className="tnum">02-123-4567</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="size-4 shrink-0 text-primary" />
              <span>hello@wanderlist.co</span>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin className="size-4 shrink-0 text-primary" />
              <span>อาคารเวิลด์ทราเวล ชั้น 12 ถนนสุขุมวิท กรุงเทพฯ</span>
            </li>
          </ul>
        </div>
      </Container>

      <div className="border-t border-border">
        <Container className="flex flex-col items-center justify-between gap-2 py-5 text-xs text-faint sm:flex-row">
          <p>© 2569 Wanderlist Travel — ผลงานตัวอย่างเพื่อการสาธิต</p>
          <p>ราคาและข้อมูลทั้งหมดเป็นข้อมูลจำลอง</p>
        </Container>
      </div>
    </footer>
  );
}
