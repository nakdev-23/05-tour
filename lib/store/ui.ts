"use client";

import { create } from "zustand";

export type ToastTone = "success" | "error" | "info";

export interface Toast {
  id: string;
  tone: ToastTone;
  title: string;
  description?: string;
}

interface UIState {
  toasts: Toast[];
  theme: "light" | "dark";
  toast: (t: Omit<Toast, "id">) => void;
  dismiss: (id: string) => void;
  initTheme: () => void;
  toggleTheme: () => void;
}

export const useUI = create<UIState>((set, get) => ({
  toasts: [],
  theme: "light",
  toast: (t) => {
    const id = Math.random().toString(36).slice(2);
    set((s) => ({ toasts: [...s.toasts, { ...t, id }] }));
    setTimeout(() => get().dismiss(id), 4200);
  },
  dismiss: (id) =>
    set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })),
  initTheme: () => {
    if (typeof document === "undefined") return;
    const isDark = document.documentElement.classList.contains("dark");
    set({ theme: isDark ? "dark" : "light" });
  },
  toggleTheme: () => {
    const next = get().theme === "dark" ? "light" : "dark";
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("dark", next === "dark");
      try {
        localStorage.setItem("wanderlist-theme", next);
      } catch {}
    }
    set({ theme: next });
  },
}));
