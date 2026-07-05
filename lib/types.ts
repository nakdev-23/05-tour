export type Category = "beach" | "mountain" | "city" | "culture";

export type Region = "north" | "south" | "central" | "isan" | "international";

export interface ItineraryDay {
  day: number;
  title: string;
  summary: string;
  activities: string[];
  meals: Array<"breakfast" | "lunch" | "dinner">;
  stay?: string;
}

export interface Review {
  id: string;
  tourId: string;
  author: string;
  avatarSeed: string;
  rating: number; // 1-5
  date: string; // ISO
  title: string;
  body: string;
  travelStyle?: string;
}

export interface AddOn {
  id: string;
  label: string;
  description: string;
  price: number; // per traveler
}

export interface Tour {
  id: string;
  slug: string;
  title: string;
  destination: string;
  country: string;
  region: Region;
  category: Category;
  summary: string;
  description: string;
  price: number; // per traveler, THB
  originalPrice?: number; // for showing a discount
  durationDays: number;
  durationNights: number;
  groupSizeMax: number;
  rating: number; // cached avg
  reviewCount: number;
  featured: boolean;
  heroImage: string;
  gallery: string[];
  imageSeed: number; // LoremFlickr lock/seed base
  highlights: string[];
  itinerary: ItineraryDay[];
  inclusions: string[];
  exclusions: string[];
  addOns: AddOn[];
  departureDates: string[]; // ISO dates
  startPoint: string;
  createdAt: string;
  active: boolean;
}

export type Role = "traveler" | "admin";

export interface Session {
  role: Role;
  name: string;
  email: string;
}

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled";

export type PaymentMethod = "card" | "promptpay" | "banktransfer";

export interface TravelerInfo {
  fullName: string;
  nationalId: string;
  type: "adult" | "child";
}

export interface Booking {
  id: string;
  ref: string;
  tourId: string;
  tourTitle: string;
  destination: string;
  heroImage: string;
  imageSeed: number;
  departureDate: string; // ISO
  travelers: number;
  adults: number;
  children: number;
  travelerInfos: TravelerInfo[];
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  note?: string;
  addOnIds: string[];
  addOnsSnapshot: AddOn[];
  unitPrice: number;
  addOnTotal: number;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paymentMethod: PaymentMethod;
  status: BookingStatus;
  createdAt: string;
  durationDays: number;
  durationNights: number;
}

export interface PriceBreakdown {
  unitPrice: number;
  travelers: number;
  base: number;
  addOnPerTraveler: number;
  addOnTotal: number;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
}
