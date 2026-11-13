import { describe, expect, it } from "vitest";
import { frameHeightCss, placeStage, type StageModel } from "./stagePlacement";

// Works the CSS out the way the browser would, for a frame `width` px wide (100cqw = width).
function evaluateCss(css: string, width: number) {
  const n = css.match(/-?\d+(\.\d+)?/g)!.map(Number);
  // clamp(MIN px, calc((100cqw - PAD px) * RATIO + PAD px), MAX px) → numbers: MIN, 100, PAD, RATIO, PAD, MAX
  const [min, , pad, ratio, pad2, max] = n;
  return Math.min(max, Math.max(min, (width - pad) * ratio + pad2));
}

const model: StageModel = { extent: { left: 385, top: 200, width: 750, height: 385 }, collapsed: { top: 135, bottom: 175 }, minScale: 0.4 };

describe("frameHeightCss", () => {
  it("gives the same height as placeStage, at phone, tablet and desktop widths", () => {
    for (const width of [320, 390, 768, 1100, 1600]) {
      const js = placeStage(width, { exploded: false, onScreen: false, cardBeside: false }, model).frameHeight;
      expect(evaluateCss(frameHeightCss(model), width)).toBeCloseTo(js, 5);
    }
  });
});
