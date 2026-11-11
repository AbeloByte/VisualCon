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

// One build step: what the stage shows and what the HUD reads once it has run.
export type BuildStep = {
  id: string;
  label: string;
  layers: number; // how many stage layers exist after this step
  nodes: number;
  status: string;
  tone: "idle" | "transit" | "work" | "ok"; // HUD status colour
  caption: string; // act → react → one-line cause
};

export type Figure = FigureRef & {
  hook: string;
  steps: BuildStep[]; // the bench opens on the "paint" step, fully built (see store)
  concept: string; // **double asterisks** mark key terms
  tryIt: { title: string; code: string };
};

export const browserChassis: Figure = {
  id: "browser",
  number: "01",
  title: "The Browser Chassis",
  subtitle: "url in, pixels out",
  hook: "one URL in, one painted frame out",
  steps: [
    {
      id: "clear",
      label: "Clear bench",
      layers: 0,
      nodes: 0,
      status: "IDLE",
      tone: "idle",
      caption: "Bare bench. No bytes, no tree, no pixels. Type a URL to start.",
    },
    {
      id: "type-url",
      label: "Type URL",
      layers: 0,
      nodes: 0,
      status: "CONNECTING",
      tone: "transit",
      caption: "URL typed: the browser looks up visualcon.dev and opens a secure connection.",
    },
    {
      id: "fetch",
      label: "Fetch HTML",
      layers: 1,
      nodes: 0,
      status: "200 OK",
      tone: "transit",
      caption: "Fetched: the server sends HTML back as plain text. Still nothing to look at.",
    },
    {
      id: "parse",
      label: "Parse to DOM",
      layers: 2,
      nodes: 5,
      status: "PARSING",
      tone: "work",
      caption: "Parsed: every tag becomes a node in the DOM tree.",
    },
    {
      id: "css",
      label: "Attach CSS",
      layers: 3,
      nodes: 5,
      status: "STYLING",
      tone: "work",
      caption: "CSS attached: rules land in the CSSOM and get matched to nodes.",
    },
    {
      id: "layout",
      label: "Layout",
      layers: 4,
      nodes: 5,
      status: "LAYOUT",
      tone: "work",
      caption: "Laid out: DOM + CSSOM merge into the render tree; every box gets a size and spot.",
    },
    {
      id: "paint",
      label: "Paint",
      layers: 5,
      nodes: 5,
      status: "PAINTED",
      tone: "ok",
      caption: "Painted: boxes filled with colour and text, composited into one frame.",
    },
    {
      id: "js",
      label: "Run JS",
      layers: 5,
      nodes: 5,
      status: "REPAINTED",
      tone: "ok",
      caption: "JS ran: it changed the h1 in the DOM, so layout and paint ran again. That's a re-render.",
    },
  ],
  concept:
    "A browser is a machine that turns a **URL** into pixels. It fetches **HTML** over the network, parses it into the **DOM**, styles it with the **CSSOM**, lays out every box, then **paints** a frame. When **JavaScript** changes the tree, the line runs again. Take it apart to see each layer.",
  tryIt: {
    title: "Edit the page",
    code: `<h1>Hello, bench</h1>        <!-- one DOM node -->
<p style="color: blue">     <!-- CSSOM rule -->
  Painted in one frame.</p>`,
  },
};
