"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Review } from "@/lib/types";
import { REVIEWS } from "@/lib/data/reviews";

interface ReviewsState {
  reviews: Review[];
  hydrated: boolean;
  setHydrated: () => void;
  addReview: (review: Review) => void;
  resetSeed: () => void;
}

export const useReviews = create<ReviewsState>()(
  persist(
    (set) => ({
      reviews: REVIEWS,
      hydrated: false,
      setHydrated: () => set({ hydrated: true }),
      addReview: (review) => set((s) => ({ reviews: [review, ...s.reviews] })),
      resetSeed: () => set({ reviews: REVIEWS }),
    }),
    {
      name: "wanderlist-reviews",
      version: 1,
      onRehydrateStorage: () => (state) => state?.setHydrated(),
    },
  ),
);
