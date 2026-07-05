import type { Booking, BookingStatus, PaymentMethod } from "@/lib/types";
import { TOURS } from "@/lib/data/tours";
import { TAX_RATE, groupDiscountRate } from "@/lib/data/constants";

const CONTACTS = [
  { name: "ปวีณา ศรีสุข", email: "paweena.s@example.com", phone: "081-234-5678" },
  { name: "ธนกร วงศ์ทอง", email: "thanakorn.w@example.com", phone: "089-876-5432" },
  { name: "จิราพร แก้วมณี", email: "jiraporn.k@example.com", phone: "062-345-6789" },
  { name: "ณัฐวุฒิ พรหมมา", email: "nattawut.p@example.com", phone: "086-111-2233" },
  { name: "สุชานรี ทองดี", email: "suchanaree.t@example.com", phone: "091-555-7788" },
  { name: "อรรถพล เจริญสุข", email: "attapon.j@example.com", phone: "084-909-1212" },
  { name: "กมลชนก ใจดี", email: "kamonchanok.j@example.com", phone: "065-778-9900" },
  { name: "พีระพงษ์ สายลม", email: "peerapong.s@example.com", phone: "088-334-5567" },
  { name: "ศิริพร บุญมี", email: "siriporn.b@example.com", phone: "090-223-4455" },
  { name: "วีรภัทร นาคเงิน", email: "weerapat.n@example.com", phone: "083-667-8899" },
];

interface Recipe {
  tourIdx: number;
  dateOffset: number; // index into tour.departureDates
  adults: number;
  children: number;
  status: BookingStatus;
  payment: PaymentMethod;
  contact: number;
  createdAt: string;
  addOns: number; // how many add-ons to attach
}

const RECIPES: Recipe[] = [
  { tourIdx: 2, dateOffset: 0, adults: 2, children: 0, status: "confirmed", payment: "card", contact: 0, createdAt: "2026-06-24T09:12:00", addOns: 2 },
  { tourIdx: 0, dateOffset: 1, adults: 4, children: 1, status: "pending", payment: "promptpay", contact: 1, createdAt: "2026-06-28T14:40:00", addOns: 1 },
  { tourIdx: 1, dateOffset: 0, adults: 2, children: 0, status: "confirmed", payment: "promptpay", contact: 2, createdAt: "2026-06-20T18:05:00", addOns: 1 },
  { tourIdx: 6, dateOffset: 2, adults: 3, children: 0, status: "confirmed", payment: "card", contact: 3, createdAt: "2026-06-15T11:30:00", addOns: 0 },
  { tourIdx: 10, dateOffset: 1, adults: 2, children: 2, status: "pending", payment: "banktransfer", contact: 4, createdAt: "2026-06-29T08:20:00", addOns: 2 },
  { tourIdx: 3, dateOffset: 0, adults: 2, children: 0, status: "confirmed", payment: "card", contact: 5, createdAt: "2026-05-30T16:00:00", addOns: 1 },
  { tourIdx: 15, dateOffset: 0, adults: 6, children: 0, status: "completed", payment: "banktransfer", contact: 6, createdAt: "2026-04-12T10:15:00", addOns: 1 },
  { tourIdx: 4, dateOffset: 0, adults: 2, children: 1, status: "completed", payment: "promptpay", contact: 7, createdAt: "2026-04-02T13:45:00", addOns: 0 },
  { tourIdx: 11, dateOffset: 1, adults: 4, children: 0, status: "cancelled", payment: "card", contact: 8, createdAt: "2026-05-18T19:22:00", addOns: 1 },
  { tourIdx: 13, dateOffset: 2, adults: 2, children: 0, status: "confirmed", payment: "card", contact: 9, createdAt: "2026-06-26T12:00:00", addOns: 2 },
  { tourIdx: 12, dateOffset: 0, adults: 2, children: 0, status: "completed", payment: "promptpay", contact: 0, createdAt: "2026-03-22T09:00:00", addOns: 1 },
  { tourIdx: 7, dateOffset: 1, adults: 3, children: 1, status: "confirmed", payment: "banktransfer", contact: 2, createdAt: "2026-06-10T15:30:00", addOns: 0 },
];

function makeSeedBooking(recipe: Recipe, i: number): Booking {
  const tour = TOURS[recipe.tourIdx];
  const contact = CONTACTS[recipe.contact];
  const travelers = recipe.adults + recipe.children;
  const departureDate =
    tour.departureDates[recipe.dateOffset] ?? tour.departureDates[0];
  const addOnsSnapshot = tour.addOns.slice(0, recipe.addOns);
  const addOnPerTraveler = addOnsSnapshot.reduce((s, a) => s + a.price, 0);
  const addOnTotal = addOnPerTraveler * travelers;
  const base = tour.price * travelers;
  const subtotal = base + addOnTotal;
  const discount = Math.round(subtotal * groupDiscountRate(travelers));
  const tax = Math.round((subtotal - discount) * TAX_RATE);
  const total = subtotal - discount + tax;

  return {
    id: `seed-${i}`,
    ref: `WL-${(1000 + i * 137).toString(36).toUpperCase().padStart(5, "0").slice(-5)}`,
    tourId: tour.id,
    tourTitle: tour.title,
    destination: tour.destination,
    heroImage: tour.heroImage,
    imageSeed: tour.imageSeed,
    departureDate,
    travelers,
    adults: recipe.adults,
    children: recipe.children,
    travelerInfos: Array.from({ length: travelers }, (_, t) => ({
      fullName: t === 0 ? contact.name : `ผู้ร่วมเดินทาง ${t + 1}`,
      nationalId: "",
      type: t < recipe.adults ? "adult" : ("child" as "adult" | "child"),
    })),
    contactName: contact.name,
    contactEmail: contact.email,
    contactPhone: contact.phone,
    note: "",
    addOnIds: addOnsSnapshot.map((a) => a.id),
    addOnsSnapshot,
    unitPrice: tour.price,
    addOnTotal,
    subtotal,
    discount,
    tax,
    total,
    paymentMethod: recipe.payment,
    status: recipe.status,
    createdAt: new Date(recipe.createdAt).toISOString(),
    durationDays: tour.durationDays,
    durationNights: tour.durationNights,
  };
}

export const SEED_BOOKINGS: Booking[] = RECIPES.map(makeSeedBooking);
