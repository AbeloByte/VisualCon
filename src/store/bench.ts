import { create } from "zustand";

// Steps before this have nothing painted yet, so there's no picture to put on a screen.
export const PAINT_STEP = 6;

// Vibe tells the lesson as a metaphor (building a house); Code uses the real terms.
export type Lens = "vibe" | "code";

// The page being built, as written in the Try It Yourself sandbox.
export type PageSource = { heading: string; text: string; color: string };
export const DEFAULT_PAGE: PageSource = { heading: "Hello, bench", text: "Painted in one frame.", color: "royalblue" };

// Which stage layers re-run when part of the source changes: text edits rebuild the tree and
// everything after it; a colour edit only touches the styles and the paint.
const affected: Record<keyof PageSource, string[]> = {
  heading: ["network", "dom", "layout", "pixels"],
  text: ["network", "dom", "layout", "pixels"],
  color: ["network", "cssom", "pixels"],
};

// Visual stage controls. Components subscribe to single fields to avoid re-rendering the bench.
type BenchState = {
  page: PageSource;
  setPage: (page: PageSource) => void;
  pulse: { layers: string[]; n: number }; // layers to flash after an edit; n restarts the flash
  resetPage: () => void;
  lens: Lens;
  setLens: (lens: Lens) => void;
  buildStep: number; // index into the figure's steps; the bench opens fully built
  setBuildStep: (step: number) => void;
  exploded: boolean;
  toggleExploded: () => void;
  onScreen: boolean; // camera swung round to face the finished page, framed as a monitor
  toggleOnScreen: () => void;
  activeLayerId: string | null; // layer pulled forward into the 2D inspect card
  setActiveLayer: (id: string | null) => void;
};

export const useBench = create<BenchState>((set) => ({
  page: DEFAULT_PAGE,
  setPage: (page) =>
    set((s) => {
      const changed = (Object.keys(page) as (keyof PageSource)[]).filter((k) => page[k] !== s.page[k]);
      if (changed.length === 0) return {};
      return { page, pulse: { layers: [...new Set(changed.flatMap((k) => affected[k]))], n: s.pulse.n + 1 } };
    }),
  pulse: { layers: [], n: 0 },
  resetPage: () => useBench.getState().setPage(DEFAULT_PAGE),
  lens: "code",
  setLens: (lens) => set({ lens }),
  buildStep: PAINT_STEP,
  setBuildStep: (buildStep) => set((s) => ({ buildStep, onScreen: s.onScreen && buildStep >= PAINT_STEP })),
  exploded: false,
  toggleExploded: () => set((s) => ({ exploded: !s.exploded, onScreen: false })),
  onScreen: false,
  toggleOnScreen: () =>
    set((s) =>
      s.onScreen || s.buildStep < PAINT_STEP
        ? { onScreen: false }
        : { onScreen: true, exploded: false, activeLayerId: null },
    ),
  activeLayerId: null,
  setActiveLayer: (id) => set({ activeLayerId: id }),
}));
