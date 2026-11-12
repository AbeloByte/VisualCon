import type { Reading } from "@/content/types";

// The CSS that sizes one element, in px. Thicknesses apply on all four sides.
export type BoxSizing = "content-box" | "border-box";
export type BoxSpec = {
  width: number;
  height: number;
  padding: number;
  border: number;
  margin: number;
  sizing: BoxSizing;
};

export type Size = { width: number; height: number };

// The four boxes, from the outside in. Also the stage's stacking order, bottom to top.
export const LAYER_IDS = ["margin", "border", "padding", "content"] as const;
export type BoxLayerId = (typeof LAYER_IDS)[number];

// The ring each layer adds around the box inside it; the content box is solid.
export const thicknessOf = (spec: BoxSpec, id: BoxLayerId) => (id === "content" ? 0 : spec[id]);

// A layer exists once it has some thickness. The content box always exists.
export const hasLayer = (spec: BoxSpec, id: BoxLayerId) => id === "content" || spec[id] > 0;

const grow = ({ width, height }: Size, by: number): Size => ({ width: width + 2 * by, height: height + 2 * by });

// The outer size of every box, the way the browser works it out.
// content-box: width and height set the content. border-box: they set the border box, and the content gets what's left.
export function boxSizes(spec: BoxSpec): Record<BoxLayerId, Size> {
  const inset = spec.padding + spec.border;
  const content =
    spec.sizing === "content-box"
      ? { width: spec.width, height: spec.height }
      : { width: Math.max(0, spec.width - 2 * inset), height: Math.max(0, spec.height - 2 * inset) };
  const padding = grow(content, spec.padding);
  const border = grow(padding, spec.border);
  return { content, padding, border, margin: grow(border, spec.margin) };
}

export const formatSize = ({ width, height }: Size) => `${width}×${height}`;

// Content: what the text gets. Box: what you see (offsetWidth × offsetHeight). Footprint: the space it claims.
export function boxReadout(spec: BoxSpec): Reading[] {
  const sizes = boxSizes(spec);
  return [
    { label: "Content", value: formatSize(sizes.content) },
    { label: "Box", value: formatSize(sizes.border) },
    { label: "Footprint", value: formatSize(sizes.margin) },
  ];
}
