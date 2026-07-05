"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Role } from "@/lib/types";

interface SessionState {
  role: Role;
  name: string;
  email: string;
  hydrated: boolean;
  setRole: (role: Role) => void;
  setHydrated: () => void;
}

const PROFILES: Record<Role, { name: string; email: string }> = {
  traveler: { name: "คุณอันทิกา", email: "anthika.k@example.com" },
  admin: { name: "ทีมผู้ดูแล", email: "admin@wanderlist.co" },
};

export const useSession = create<SessionState>()(
  persist(
    (set) => ({
      role: "traveler",
      name: PROFILES.traveler.name,
      email: PROFILES.traveler.email,
      hydrated: false,
      setRole: (role) =>
        set({ role, name: PROFILES[role].name, email: PROFILES[role].email }),
      setHydrated: () => set({ hydrated: true }),
    }),
    {
      name: "wanderlist-session",
      onRehydrateStorage: () => (state) => state?.setHydrated(),
    },
  ),
);
