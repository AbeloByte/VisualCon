"use client";

import type { Lensed } from "@/content/figures";
import { useBench } from "@/store/bench";

// Prints whichever version of a piece of copy matches the current lens.
export function LensText({ text }: { text: Lensed }) {
  return <>{text[useBench((s) => s.lens)]}</>;
}
