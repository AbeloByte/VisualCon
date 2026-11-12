"use client";

import { useEffect } from "react";

// Keeps the inspected layer valid: deselects it when the build rewinds past it, and on Escape.
export function useInspection(activeIndex: number, built: number, select: (id: string | null) => void) {
  useEffect(() => {
    if (activeIndex >= built) select(null);
  }, [activeIndex, built, select]);

  useEffect(() => {
    if (activeIndex < 0) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && select(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, select]);
}
