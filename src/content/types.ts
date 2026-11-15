// Shapes every figure's content follows. Copy follows the field-manual tone in CLAUDE.md.

// Copy told twice: "code" uses the real terms, "vibe" tells it as a metaphor.
export type Lensed = { code: string; vibe: string };
export type Lens = keyof Lensed;

export type FigureRef = {
  id: string;
  number: string;
  title: string;
  subtitle: string;
};

export type FigureSection = {
  kicker: string; // where it sits in the track, e.g. "Part 1"
  name: string; // what the part covers, e.g. "HTML skeleton"
  tag: "Web" | "HTML" | "CSS" | "JS"; // the part's short name, shown on each of its figures
  figures: FigureRef[];
};

// A track is one whole course: Foundations now; later ones like Libraries or Frameworks.
// Track → parts (sections) → figures.
export type Track = {
  id: string;
  title: string;
  sections: FigureSection[];
};

export type Reading = { label: string; value: string };

// One build step: what the HUD reads and what the caption says once it has run.
export type BuildStep = {
  id: string;
  label: string; // buttons keep the real term in both lenses
  status: string;
  tone: "idle" | "transit" | "work" | "ok"; // HUD status colour
  readout: Reading[]; // figure-specific numbers shown beside the status
  caption: Lensed; // act → react → one-line cause
};

// Optional fine print under a figure: one topic the lesson only touched on, told in real terms.
export type DeepNote = {
  id: string;
  step?: string; // the step id it expands on, if any; that step's caption links to it
  title: string;
  code?: string; // an example shown above the text, as written on the wire
  body: string[]; // paragraphs; **double asterisks** mark key terms
};

export type Figure<Step extends BuildStep = BuildStep> = FigureRef & {
  hook: Lensed;
  steps: Step[];
  openOnStep: string; // step id the bench opens on (fully built, so there's something to take apart)
  screenFromStep?: string; // step id from which "View on screen" is allowed; omit to hide it
  onScreenCaption?: Lensed;
  concept: Lensed; // **double asterisks** mark key terms
  tryIt: { title: string; code: string };
  deeper?: DeepNote[];
  // A figure whose view switch shows a step's hidden machinery instead of pulling layers apart.
  // `only`: the figure has nothing to pull apart, so the deep view switch stands in for Exploded view.
  deepView?: { steps: string[]; hint: string; elsewhere: string; only?: boolean }; // step ids that have one; tooltips for when it's there and when it isn't
};

// A guided lesson: the steps are told as a story, one short text at a time, in the order they're written.
// A question stops the story until the learner answers; the next step explains the answer either way.
export type Ask = {
  options: string[];
  answer: string;
  right: Lensed; // shown under the question once they pick the answer
  wrong: Lensed; // shown once they pick anything else
};

export type StoryStep = BuildStep & {
  part: string; // the chapter this step belongs to, e.g. "The problem"
  short?: string; // a few words for its numbered step pill; the full label otherwise
  ask?: Ask;
};
