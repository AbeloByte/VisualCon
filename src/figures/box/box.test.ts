import { describe, expect, it } from "vitest";
import { boxReadout, boxSizes, hasLayer, thicknessOf } from "./box";
import { boxModel, CARD } from "./content";
import { layerLabel } from "./layers";

describe("boxSizes", () => {
  it("grows outward from the content box by default", () => {
    expect(boxSizes(CARD)).toEqual({
      content: { width: 160, height: 90 },
      padding: { width: 192, height: 122 },
      border: { width: 204, height: 134 },
      margin: { width: 252, height: 182 },
    });
  });

  it("fits padding and border inside the width with border-box", () => {
    const sizes = boxSizes({ ...CARD, sizing: "border-box" });
    expect(sizes.border).toEqual({ width: 160, height: 90 });
    expect(sizes.content).toEqual({ width: 116, height: 46 });
    expect(sizes.margin).toEqual({ width: 208, height: 138 });
  });

  it("never gives the content a negative size", () => {
    expect(boxSizes({ ...CARD, height: 20, sizing: "border-box" }).content).toEqual({ width: 116, height: 0 });
  });
});

describe("layers", () => {
  it("exist once they have some thickness; content always exists", () => {
    const bare = { ...CARD, padding: 0, border: 0, margin: 0 };
    expect(["content", "padding", "border", "margin"].map((id) => hasLayer(bare, id as never))).toEqual([true, false, false, false]);
    expect(thicknessOf(CARD, "padding")).toBe(16);
    expect(thicknessOf(CARD, "content")).toBe(0);
  });

  it("label themselves with their live value in code, and a metaphor in vibe", () => {
    expect(layerLabel(CARD, "padding")).toEqual({ code: "padding 16px", vibe: "Mat" });
    expect(layerLabel(CARD, "content").code).toBe("content 160×90");
  });
});

describe("the build steps", () => {
  const readout = (id: string) => boxModel.steps.find((s) => s.id === id)!.readout.map((r) => r.value);

  it("grow the box one layer at a time", () => {
    expect(readout("content")).toEqual(["160×90", "160×90", "160×90"]);
    expect(readout("padding")).toEqual(["160×90", "192×122", "192×122"]);
    expect(readout("border")).toEqual(["160×90", "204×134", "204×134"]);
    expect(readout("margin")).toEqual(["160×90", "204×134", "252×182"]);
  });

  it("show border-box shrinking the content instead of growing the box", () => {
    expect(readout("border-box")).toEqual(["116×46", "160×90", "208×138"]);
    expect(boxReadout(CARD).map((r) => r.label)).toEqual(["Content", "Box", "Footprint"]);
  });

  it("match what the captions promise", () => {
    for (const step of boxModel.steps) {
      for (const size of step.caption.code.match(/\d+×\d+/g) ?? []) {
        expect(step.readout.map((r) => r.value)).toContain(size);
      }
    }
  });
});
