import { create } from "zustand";

// Visual stage controls. Components subscribe to single fields to avoid re-rendering the bench.
type BenchState = {
  exploded: boolean;
  toggleExploded: () => void;
};

export const useBench = create<BenchState>((set) => ({
  exploded: false,
  toggleExploded: () => set((s) => ({ exploded: !s.exploded })),
}));
