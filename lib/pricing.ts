import type { AddOn, PriceBreakdown } from "@/lib/types";
import { TAX_RATE, groupDiscountRate } from "@/lib/data/constants";

export function computePrice(
  unitPrice: number,
  travelers: number,
  addOns: AddOn[],
): PriceBreakdown {
  const base = unitPrice * travelers;
  const addOnPerTraveler = addOns.reduce((s, a) => s + a.price, 0);
  const addOnTotal = addOnPerTraveler * travelers;
  const subtotal = base + addOnTotal;
  const discount = Math.round(subtotal * groupDiscountRate(travelers));
  const tax = Math.round((subtotal - discount) * TAX_RATE);
  const total = subtotal - discount + tax;
  return {
    unitPrice,
    travelers,
    base,
    addOnPerTraveler,
    addOnTotal,
    subtotal,
    discount,
    tax,
    total,
  };
}
