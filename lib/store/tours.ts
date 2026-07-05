"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Tour } from "@/lib/types";
import { TOURS } from "@/lib/data/tours";

export type TourInput = Omit<Tour, "slug" | "createdAt" | "gallery" | "heroImage"> & {
  heroImage?: string;
  gallery?: string[];
};

interface ToursState {
  tours: Tour[];
  hydrated: boolean;
  setHydrated: () => void;
  addTour: (tour: Tour) => void;
  updateTour: (id: string, patch: Partial<Tour>) => void;
  deleteTour: (id: string) => void;
  toggleActive: (id: string) => void;
  resetSeed: () => void;
}

export const useTours = create<ToursState>()(
  persist(
    (set) => ({
      tours: TOURS,
      hydrated: false,
      setHydrated: () => set({ hydrated: true }),
      addTour: (tour) => set((s) => ({ tours: [tour, ...s.tours] })),
      updateTour: (id, patch) =>
        set((s) => ({
          tours: s.tours.map((t) => (t.id === id ? { ...t, ...patch } : t)),
        })),
      deleteTour: (id) =>
        set((s) => ({ tours: s.tours.filter((t) => t.id !== id) })),
      toggleActive: (id) =>
        set((s) => ({
          tours: s.tours.map((t) =>
            t.id === id ? { ...t, active: !t.active } : t,
          ),
        })),
      resetSeed: () => set({ tours: TOURS }),
    }),
    {
      name: "wanderlist-tours",
      version: 1,
      onRehydrateStorage: () => (state) => state?.setHydrated(),
    },
  ),
);
