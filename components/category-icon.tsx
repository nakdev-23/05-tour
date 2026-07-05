import { Waves, Mountain, Building2, Landmark, type LucideIcon } from "lucide-react";
import type { Category } from "@/lib/types";

const MAP: Record<Category, LucideIcon> = {
  beach: Waves,
  mountain: Mountain,
  city: Building2,
  culture: Landmark,
};

export function CategoryIcon({
  category,
  className,
}: {
  category: Category;
  className?: string;
}) {
  const Icon = MAP[category];
  return <Icon className={className} aria-hidden />;
}

export { MAP as CATEGORY_ICONS };
