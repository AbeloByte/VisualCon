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

export const allFigures: FigureRef[] = benchIndex.flatMap((s) => s.figures);

// Copy told twice: "code" uses the real terms, "vibe" tells it as a metaphor (Fig. 01: building a house).
export type Lensed = { code: string; vibe: string };

// One build step: what the stage shows and what the HUD reads once it has run.
export type BuildStep = {
  id: string;
  label: string; // buttons keep the real term in both lenses
  layers: number; // how many stage layers exist after this step
  nodes: number;
  status: string;
  tone: "idle" | "transit" | "work" | "ok"; // HUD status colour
  caption: Lensed; // act → react → one-line cause
};

export type Figure = FigureRef & {
  hook: Lensed;
  steps: BuildStep[]; // the bench opens on the "paint" step, fully built (see store)
  onScreenCaption: Lensed;
  concept: Lensed; // **double asterisks** mark key terms
  tryIt: { title: string; code: string };
};

export const browserChassis: Figure = {
  id: "browser",
  number: "01",
  title: "The Browser Chassis",
  subtitle: "url in, pixels out",
  hook: {
    code: "one URL in, one painted frame out",
    vibe: "one address in, one finished house out",
  },
  steps: [
    {
      id: "clear",
      label: "Clear bench",
      layers: 0,
      nodes: 0,
      status: "IDLE",
      tone: "idle",
      caption: {
        code: "Bare bench. No bytes, no tree, no pixels. Type a URL to start.",
        vibe: "Empty plot. No plans, no frame, no house. Give an address to start.",
      },
    },
    {
      id: "type-url",
      label: "Type URL",
      layers: 0,
      nodes: 0,
      status: "CONNECTING",
      tone: "transit",
      caption: {
        code: "URL typed: the browser looks up visualcon.dev and opens a secure connection.",
        vibe: "Address given: the browser looks up where the builder works and rings them.",
      },
    },
    {
      id: "fetch",
      label: "Fetch HTML",
      layers: 1,
      nodes: 0,
      status: "200 OK",
      tone: "transit",
      caption: {
        code: "Fetched: the server sends HTML back as plain text. Still nothing to look at.",
        vibe: "Plans delivered: a stack of instructions. Nothing built yet.",
      },
    },
    {
      id: "parse",
      label: "Parse to DOM",
      layers: 2,
      nodes: 5,
      status: "PARSING",
      tone: "work",
      caption: {
        code: "Parsed: every tag becomes a node in the DOM tree.",
        vibe: "Frame raised: every line of the plans becomes a beam.",
      },
    },
    {
      id: "css",
      label: "Attach CSS",
      layers: 3,
      nodes: 5,
      status: "STYLING",
      tone: "work",
      caption: {
        code: "CSS attached: rules land in the CSSOM and get matched to nodes.",
        vibe: "Finishes picked: every colour and size is matched to a beam.",
      },
    },
    {
      id: "layout",
      label: "Layout",
      layers: 4,
      nodes: 5,
      status: "LAYOUT",
      tone: "work",
      caption: {
        code: "Laid out: DOM + CSSOM merge into the render tree; every box gets a size and spot.",
        vibe: "Measured: every room gets its exact size and spot on the plot.",
      },
    },
    {
      id: "paint",
      label: "Paint",
      layers: 5,
      nodes: 5,
      status: "PAINTED",
      tone: "ok",
      caption: {
        code: "Painted: boxes filled with colour and text, composited into one frame.",
        vibe: "Painted: every surface filled in. The house is ready to show.",
      },
    },
    {
      id: "js",
      label: "Run JS",
      layers: 5,
      nodes: 5,
      status: "REPAINTED",
      tone: "ok",
      caption: {
        code: "JS ran: it changed the h1 in the DOM, so layout and paint ran again. That's a re-render.",
        vibe: "Renovation: a script swapped the sign over the door, so the crew re-measured and repainted.",
      },
    },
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
};

// Figures with a working bench. Anything in the index but not here shows a "coming soon" page.
export const builtFigures: Record<string, Figure> = {
  [browserChassis.id]: browserChassis,
};
