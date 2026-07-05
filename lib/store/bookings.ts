"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Booking, BookingStatus } from "@/lib/types";
import { SEED_BOOKINGS } from "@/lib/data/bookings";

interface BookingsState {
  bookings: Booking[];
  hydrated: boolean;
  setHydrated: () => void;
  addBooking: (booking: Booking) => void;
  setStatus: (id: string, status: BookingStatus) => void;
  cancelBooking: (id: string) => void;
  removeBooking: (id: string) => void;
  resetSeed: () => void;
}

export const useBookings = create<BookingsState>()(
  persist(
    (set) => ({
      bookings: SEED_BOOKINGS,
      hydrated: false,
      setHydrated: () => set({ hydrated: true }),
      addBooking: (booking) =>
        set((s) => ({ bookings: [booking, ...s.bookings] })),
      setStatus: (id, status) =>
        set((s) => ({
          bookings: s.bookings.map((b) =>
            b.id === id ? { ...b, status } : b,
          ),
        })),
      cancelBooking: (id) =>
        set((s) => ({
          bookings: s.bookings.map((b) =>
            b.id === id ? { ...b, status: "cancelled" } : b,
          ),
        })),
      removeBooking: (id) =>
        set((s) => ({ bookings: s.bookings.filter((b) => b.id !== id) })),
      resetSeed: () => set({ bookings: SEED_BOOKINGS }),
    }),
    {
      name: "wanderlist-bookings",
      version: 1,
      onRehydrateStorage: () => (state) => state?.setHydrated(),
    },
  ),
);
