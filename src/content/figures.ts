// Bench index and per-figure content. Copy follows the field-manual tone in CLAUDE.md.

export type FigureRef = {
  id: string;
  number: string;
  title: string;
  subtitle: string;
};

export type FigureSection = {
  label: string;
  figures: FigureRef[];
};

export const benchIndex: FigureSection[] = [
  {
    label: "Start here",
    figures: [
      { id: "browser", number: "01", title: "The Browser Chassis", subtitle: "url in, pixels out" },
    ],
  },
  {
    label: "Part 1 · HTML skeleton",
    figures: [
      { id: "dom", number: "02", title: "The DOM Tree", subtitle: "markup becomes a tree" },
    ],
  },
  {
    label: "Part 2 · CSS paint + layout",
    figures: [
      { id: "box-model", number: "03", title: "The Box Model", subtitle: "every element is a box" },
    ],
  },
  {
    label: "Part 3 · JavaScript runtime",
    figures: [
      { id: "event-loop", number: "04", title: "The Event Loop", subtitle: "one thread, one queue" },
    ],
  },
];

export type HudReading = { label: string; value: string };

export type BenchAction = { id: string; label: string };

export type Figure = FigureRef & {
  hook: string;
  hud: HudReading[];
  actions: BenchAction[];
  concept: string; // **double asterisks** mark key terms
  tryIt: { title: string; code: string };
};

export const browserChassis: Figure = {
  id: "browser",
  number: "01",
  title: "The Browser Chassis",
  subtitle: "url in, pixels out",
  hook: "one URL in, one painted frame out",
  hud: [
    { label: "Layers", value: "0/5" },
    { label: "Status", value: "READY" },
  ],
  actions: [
    { id: "type-url", label: "Type URL" },
    { id: "fetch", label: "Fetch HTML" },
    { id: "parse", label: "Parse to DOM" },
    { id: "css", label: "Attach CSS" },
    { id: "js", label: "Run JS" },
    { id: "paint", label: "Paint" },
    { id: "explode", label: "Exploded view" },
  ],
  concept:
    "A browser is a machine that turns a **URL** into pixels. It fetches **HTML** over the network, parses it into the **DOM**, styles it with the **CSSOM**, runs **JavaScript**, then paints a frame, about 60 times a second. Take it apart to see each layer.",
  tryIt: {
    title: "Edit the page",
    code: `<h1>Hello, bench</h1>        <!-- one DOM node -->
<p style="color: blue">     <!-- CSSOM rule -->
  Painted in one frame.</p>`,
  },
};
