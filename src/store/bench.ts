import { create } from "zustand";

// Steps before this have nothing painted yet, so there's no picture to put on a screen.
export const PAINT_STEP = 6;

// Visual stage controls. Components subscribe to single fields to avoid re-rendering the bench.
type BenchState = {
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
