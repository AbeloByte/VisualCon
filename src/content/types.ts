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
  label: string;
  figures: FigureRef[];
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

export type Figure<Step extends BuildStep = BuildStep> = FigureRef & {
  hook: Lensed;
  steps: Step[];
  openOnStep: string; // step id the bench opens on (fully built, so there's something to take apart)
  screenFromStep?: string; // step id from which "View on screen" is allowed; omit to hide it
  onScreenCaption?: Lensed;
  concept: Lensed; // **double asterisks** mark key terms
  tryIt: { title: string; code: string };
};
