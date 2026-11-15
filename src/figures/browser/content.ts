import type { BuildStep, Figure, Lensed } from "@/content/types";
import { browserDeeper } from "./deeper";

export const TOTAL_LAYERS = 5;

// Browser steps also say how many stage layers exist once they've run.
export type BrowserStep = BuildStep & { layers: number };

function step(
  id: string,
  label: string,
  layers: number,
  nodes: number,
  status: string,
  tone: BuildStep["tone"],
  caption: Lensed,
): BrowserStep {
  return {
    id,
    label,
    layers,
    status,
    tone,
    caption,
    readout: [
      { label: "Layers", value: `${layers}/${TOTAL_LAYERS}` },
      { label: "Nodes", value: String(nodes) },
    ],
  };
}

export const browserChassis: Figure<BrowserStep> = {
  id: "browser",
  number: "01",
  title: "The Browser Chassis",
  subtitle: "url in, pixels out",
  hook: {
    code: "one URL in, one painted frame out",
    vibe: "one address in, one finished house out",
  },
  openOnStep: "paint",
  screenFromStep: "paint",
  steps: [
    step("clear", "Clear bench", 0, 0, "IDLE", "idle", {
      code: "Bare bench. No bytes, no tree, no pixels. Type a URL to start.",
      vibe: "Empty plot. No plans, no frame, no house. Give an address to start.",
    }),
    step("type-url", "Type URL", 0, 0, "CONNECTING", "transit", {
      code: "URL typed: the browser looks up visualcon.dev and opens a secure connection.",
      vibe: "Address given: the browser looks up where the builder works and rings them.",
    }),
    step("fetch", "Fetch HTML", 1, 0, "200 OK", "transit", {
      code: "Fetched: the server sends HTML back as plain text. Still nothing to look at.",
      vibe: "Plans delivered: a stack of instructions. Nothing built yet.",
    }),
    step("parse", "Parse to DOM", 2, 5, "PARSING", "work", {
      code: "Parsed: every tag becomes a node in the DOM tree.",
      vibe: "Frame raised: every line of the plans becomes a beam.",
    }),
    step("css", "Attach CSS", 3, 5, "STYLING", "work", {
      code: "CSS attached: rules land in the CSSOM and get matched to nodes.",
      vibe: "Finishes picked: every colour and size is matched to a beam.",
    }),
    step("layout", "Layout", 4, 5, "LAYOUT", "work", {
      code: "Laid out: DOM + CSSOM merge into the render tree; every box gets a size and spot.",
      vibe: "Measured: every room gets its exact size and spot on the plot.",
    }),
    step("paint", "Paint", 5, 5, "PAINTED", "ok", {
      code: "Painted: boxes filled with colour and text, composited into one frame.",
      vibe: "Painted: every surface filled in. The house is ready to show.",
    }),
    step("js", "Run JS", 5, 5, "REPAINTED", "ok", {
      code: "JS ran: it changed the h1 in the DOM, so layout and paint ran again. That's a re-render.",
      vibe: "Renovation: a script swapped the sign over the door, so the crew re-measured and repainted.",
    }),
  ],
  onScreenCaption: {
    code: "On screen: this one flat frame is all the user ever sees. Every layer behind it did its job and vanished.",
    vibe: "The view from the street: visitors only see the finished front. Everything behind it did its job.",
  },
  concept: {
    code: "A browser is a machine that turns a **URL** into pixels. It fetches **HTML** over the network, parses it into the **DOM**, styles it with the **CSSOM**, lays out every box, then **paints** a frame. When **JavaScript** changes the tree, the line runs again. Take it apart to see each layer.",
    vibe: "Think of the browser as a builder. The **URL** is the address, the **HTML** is the plans, the **DOM** is the frame, the **CSSOM** is the paint and finishes, and **paint** is the finished house you see. **JavaScript** is a renovation crew: change the frame and the builders redo the work.",
  },
  tryIt: {
    title: "Edit the page",
    code: `<h1>Hello, bench</h1>          <!-- one DOM node -->
<p style="color: royalblue">  <!-- CSSOM rule -->
  Painted in one frame.</p>`,
  },
  deeper: browserDeeper,
};
