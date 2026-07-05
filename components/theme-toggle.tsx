"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useUI } from "@/lib/store/ui";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const theme = useUI((s) => s.theme);
  const toggle = useUI((s) => s.toggleTheme);
  const init = useUI((s) => s.initTheme);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    init();
    setMounted(true);
  }, [init]);

  return (
    <button
      onClick={toggle}
      aria-label={theme === "dark" ? "สลับเป็นโหมดสว่าง" : "สลับเป็นโหมดมืด"}
      className={cn(
        "grid size-10 cursor-pointer place-items-center rounded-lg border border-border bg-surface text-ink transition-colors hover:bg-surface-2",
        className,
      )}
    >
      {mounted && theme === "dark" ? (
        <Sun className="size-[18px]" />
      ) : (
        <Moon className="size-[18px]" />
      )}
    </button>
  );
}
