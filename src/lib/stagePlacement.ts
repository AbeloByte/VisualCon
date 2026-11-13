// Where the stage centre sits inside its frame, and how far the model is scaled, for each camera view.
// Pure maths so the stage component only animates to the result.

export type StageModel = {
  // Unscaled bounding box of the fully exploded model + labels, measured from the stage centre.
  extent: { left: number; top: number; width: number; height: number };
  // Collapsed, the model only spans this much above/below the stage centre.
  collapsed: { top: number; bottom: number };
  // Monitor housing for the on-screen view; omit if the figure has no on-screen view.
  monitor?: { width: number; top: number; height: number; maxScale: number };
  // A wide model can let itself shrink below PLACEMENT.minScale, so it still fits a phone.
  minScale?: number;
};

export type StageView = { exploded: boolean; onScreen: boolean; cardBeside: boolean };

export type Placement = { frameHeight: number; scale: number; x: number; y: number };

export const PLACEMENT = {
  pad: 16,
  cardSpace: 346, // inspect card width + its margins; the model moves right of it on wide frames
  minScale: 0.55,
  maxScale: 1.4,
  collapsedZoom: 1.2,
};

// The same frame height as placeStage gives, written as CSS so the page can lay it out before any script
// runs: the frame never changes height once the stage measures itself, so nothing below it jumps.
// Needs the stage's wrapper to be a size container (`@container`): 100cqw is the frame's width.
export function frameHeightCss(model: StageModel): string {
  const { pad, maxScale } = PLACEMENT;
  const minScale = model.minScale ?? PLACEMENT.minScale;
  const { width: w, height: h } = model.extent;
  return `clamp(${h * minScale + 2 * pad}px, calc((100cqw - ${2 * pad}px) * ${h / w} + ${2 * pad}px), ${h * maxScale + 2 * pad}px)`;
}

export function placeStage(width: number, view: StageView, model: StageModel): Placement {
  const { pad, cardSpace, maxScale, collapsedZoom } = PLACEMENT;
  const minScale = model.minScale ?? PLACEMENT.minScale;
  const { extent, collapsed, monitor } = model;

  // The frame is always sized for the exploded model, so toggling views never shifts the page below.
  const fit = (width - 2 * pad) / extent.width;
  const base = Math.min(maxScale, Math.max(minScale, fit));
  const frameHeight = extent.height * base + 2 * pad;

  if (view.onScreen && monitor) {
    // Face the page head-on and blow the monitor up to fill the frame.
    const scale = Math.min(monitor.maxScale, (frameHeight - 2 * pad) / monitor.height, (width - 2 * pad) / monitor.width);
    return { frameHeight, scale, x: width / 2, y: (frameHeight - monitor.height * scale) / 2 + monitor.top * scale };
  }

  // Collapsed, zoom in as far as the width allows, so the room kept for the exploded stack isn't wasted.
  let scale = view.exploded ? base : base * Math.max(1, Math.min(collapsedZoom, fit / base));

  // With the inspect card open beside it, the model shrinks to fit the space right of the card.
  const regionLeft = view.cardBeside ? cardSpace : 0;
  if (view.cardBeside) scale = Math.min(scale, (width - regionLeft - 2 * pad) / extent.width);

  const x = regionLeft + (width - regionLeft - extent.width * scale) / 2 + extent.left * scale;
  const y = view.exploded
    ? (frameHeight - extent.height * scale) / 2 + extent.top * scale
    : frameHeight / 2 - ((collapsed.bottom - collapsed.top) / 2) * scale;

  return { frameHeight, scale, x, y };
}
