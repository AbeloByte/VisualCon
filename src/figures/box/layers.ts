import type { Lensed } from "@/content/types";
import { boxSizes, formatSize, type BoxLayerId, type BoxSpec } from "./box";

// What each box is called in each lens. Code labels carry the live value, e.g. "padding 16px".
const NAMES: Record<BoxLayerId, Lensed> = {
  margin: { code: "margin", vibe: "Wall space" },
  border: { code: "border", vibe: "Frame" },
  padding: { code: "padding", vibe: "Mat" },
  content: { code: "content", vibe: "Photo" },
};

export function layerLabel(spec: BoxSpec, id: BoxLayerId): Lensed {
  const value = id === "content" ? formatSize(boxSizes(spec).content) : `${spec[id]}px`;
  return { code: `${NAMES[id].code} ${value}`, vibe: NAMES[id].vibe };
}
