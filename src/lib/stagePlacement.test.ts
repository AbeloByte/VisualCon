import { describe, expect, it } from "vitest";
import { rightCorner } from "@/components/stage/iso";
import { PLACEMENT, placeStage, type StageModel } from "./stagePlacement";

const model: StageModel = {
  extent: { left: 200, top: 385, width: 520, height: 505 },
  collapsed: { top: 103, bottom: 115 },
  monitor: { width: 288, top: 109, height: 258, maxScale: 2.4 },
};
const exploded = { exploded: true, onScreen: false, cardBeside: false };
const collapsed = { exploded: false, onScreen: false, cardBeside: false };

describe("placeStage", () => {
  it("never scales past the configured limits", () => {
    expect(placeStage(5000, exploded, model).scale).toBe(PLACEMENT.maxScale);
    expect(placeStage(100, exploded, model).scale).toBe(PLACEMENT.minScale);
  });

  it("lets a wide model set its own, lower floor", () => {
    expect(placeStage(100, exploded, { ...model, minScale: 0.4 }).scale).toBe(0.4);
  });

  it("keeps the frame the same height in every view, so the page below never jumps", () => {
    const heights = [exploded, collapsed, { ...collapsed, onScreen: true }].map((v) => placeStage(900, v, model).frameHeight);
    expect(new Set(heights).size).toBe(1);
  });

  it("zooms in when collapsed, but no wider than the frame", () => {
    const wide = placeStage(2000, collapsed, model);
    expect(wide.scale).toBeCloseTo(PLACEMENT.maxScale * PLACEMENT.collapsedZoom);

    const narrow = placeStage(400, collapsed, model);
    expect(narrow.scale * model.extent.width).toBeLessThanOrEqual(400 - 2 * PLACEMENT.pad + 0.001);
  });

  it("centres the monitor horizontally when on screen", () => {
    const p = placeStage(900, { ...collapsed, onScreen: true }, model);
    expect(p.x).toBe(450);
    expect(p.scale).toBeLessThanOrEqual(model.monitor!.maxScale);
  });

  it("makes room for the inspect card by moving the model right and shrinking it", () => {
    const alone = placeStage(1000, exploded, model);
    const withCard = placeStage(1000, { ...exploded, cardBeside: true }, model);
    expect(withCard.x).toBeGreaterThan(alone.x);
    expect(withCard.scale).toBeLessThanOrEqual(alone.scale);
  });

  it("ignores the on-screen view for models without a monitor", () => {
    const noMonitor: StageModel = { extent: model.extent, collapsed: model.collapsed };
    expect(placeStage(900, { ...collapsed, onScreen: true }, noMonitor)).toEqual(placeStage(900, collapsed, noMonitor));
  });
});

describe("rightCorner", () => {
  it("matches the plain isometric corner when the model isn't turned", () => {
    const { x, y } = rightCorner(260, 190);
    expect(x).toBeCloseTo((Math.SQRT1_2 * (260 + 190)) / 2);
    expect(y).toBeCloseTo(((Math.SQRT1_2 * (190 - 260)) / 2) * 0.5);
  });

  it("swings with the turntable and comes back", () => {
    const home = rightCorner(252, 182);
    expect(rightCorner(252, 182, 30)).not.toEqual(home);
    expect(rightCorner(252, 182, 0)).toEqual(home);
  });
});
