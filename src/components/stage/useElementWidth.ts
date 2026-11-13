"use client";

import { useEffect, useRef, useState } from "react";

// Tracks an element's rendered width. Starts from `initial` until the first measurement lands; `measured`
// says it has, so a stage can stay hidden rather than show itself drawn for the wrong width.
export function useElementWidth<T extends HTMLElement>(initial: number) {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(initial);
  const [measured, setMeasured] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      setWidth(entry.contentRect.width);
      setMeasured(true);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, width, measured };
}
