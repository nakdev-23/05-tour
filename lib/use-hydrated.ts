"use client";

import { useEffect, useState } from "react";

/**
 * Returns false during SSR and the first client render, true afterwards.
 * Use to gate persisted-store-driven UI so hydration never mismatches.
 */
export function useHydrated() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}
