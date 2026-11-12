"use client";

import type { Lensed } from "@/content/types";
import { useLens } from "@/store/settings";

// Prints whichever version of a piece of copy matches the current lens.
export function LensText({ text }: { text: Lensed }) {
  return <>{text[useLens()]}</>;
}
