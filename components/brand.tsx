import Link from "next/link";
import { Compass } from "lucide-react";
import { cn } from "@/lib/utils";

export function Brand({
  className,
  href = "/",
  onDark = false,
}: {
  className?: string;
  href?: string;
  onDark?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn("group inline-flex items-center gap-2.5", className)}
      aria-label="Nakdev Tour หน้าแรก"
    >
      <span
        className={cn(
          "grid size-9 place-items-center rounded-xl shadow-sm transition-transform group-hover:rotate-[-8deg]",
          onDark ? "bg-white/15 text-white backdrop-blur" : "bg-primary text-on-primary",
        )}
      >
        <Compass className="size-5" aria-hidden />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display text-lg font-semibold tracking-tight",
            onDark ? "text-white" : "text-ink",
          )}
        >
          Nakdev Tour
        </span>
        <span
          className={cn(
            "text-[10px] font-medium uppercase tracking-[0.22em]",
            onDark ? "text-white/70" : "text-faint",
          )}
        >
          Travel &amp; Tours
        </span>
      </span>
    </Link>
  );
}
