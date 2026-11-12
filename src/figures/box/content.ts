import type { BuildStep, Figure, Lensed } from "@/content/types";
import { boxReadout, type BoxSpec } from "./box";

export type BoxStep = BuildStep & { spec: BoxSpec };

function step(id: string, label: string, status: string, tone: BuildStep["tone"], spec: BoxSpec, caption: Lensed): BoxStep {
  return { id, label, status, tone, spec, caption, readout: boxReadout(spec) };
}

// The finished card: what the steps build up to.
export const CARD: BoxSpec = { width: 160, height: 90, padding: 16, border: 6, margin: 24, sizing: "content-box" };
const bare: BoxSpec = { ...CARD, padding: 0, border: 0, margin: 0 };

export const boxModel: Figure<BoxStep> = {
  id: "box-model",
  number: "03",
  title: "The Box Model",
  subtitle: "every element is a box",
  hook: {
    code: "content, padding, border, margin: four boxes around every element",
    vibe: "a photo, a mat, a frame and the wall space around it",
  },
  openOnStep: "margin",
  steps: [
    step("content", "Content box", "CONTENT", "work", bare, {
      code: "width: 160px; height: 90px sets the content box. Text and children live here, and nothing else yet.",
      vibe: "A photo, 160 by 90. Nothing around it yet: no mat, no frame, no wall.",
    }),
    step("padding", "Add padding", "PADDED", "work", { ...bare, padding: CARD.padding }, {
      code: "padding: 16px adds room inside the box, around the content. The background paints under it, so the box grows to 192×122.",
      vibe: "A mat goes around the photo. It's part of the picture now: 16 on every side, so the whole thing grows.",
    }),
    step("border", "Add border", "BORDERED", "work", { ...bare, padding: CARD.padding, border: CARD.border }, {
      code: "border: 6px wraps the padding. It's drawn and it takes up space, so the box grows again, to 204×134.",
      vibe: "The frame goes on, around the mat. It's solid, it's visible, and it makes the picture bigger again.",
    }),
    step("margin", "Add margin", "SPACED", "ok", CARD, {
      code: "margin: 24px is space outside the border. Nothing is painted there, but it keeps neighbours away: 252×182 of floor.",
      vibe: "Hang it on the wall and leave room around it. Nobody sees that space, but no other frame may use it.",
    }),
    step("border-box", "border-box", "BORDER-BOX", "ok", { ...CARD, sizing: "border-box" }, {
      code: "box-sizing: border-box makes width include padding and border. The box shrinks to 160×90; the content gets what's left: 116×46.",
      vibe: "Now 160 is the size of the frame itself. Mat and frame keep their thickness, so the photo is cut down to fit.",
    }),
  ],
  concept: {
    code: "The browser draws every element as four nested boxes: the **content**, then **padding**, **border** and **margin** around it. By default, width sets only the content box, so padding and border make the element bigger than you asked. **box-sizing: border-box** makes width cover the border instead, which is why most stylesheets switch it on.",
    vibe: "Every element is hung like a framed photo. The **photo** is the content, the **mat** is padding, the **frame** is the border, and the **space on the wall** is margin. Add a thicker mat and the whole frame gets bigger, unless you've fixed the frame's size first.",
  },
  tryIt: {
    title: "Style the box",
    code: `.card {
  width: 160px;
  padding: 16px;
  border: 6px solid;
  margin: 24px;
}`,
  },
};
