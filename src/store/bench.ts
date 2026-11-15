import { createStore } from "zustand/vanilla";

// Per-figure stage state. One store is created for each figure the reader opens (see BenchProvider),
// so moving between figures always starts from that figure's own opening state.

export type BenchConfig = {
  stepIds: string[]; // the figure's build steps, in order
  openOnStep: string;
  screenFromStep?: string; // first step with a painted page; undefined = no "View on screen"
};

export type BenchState = {
  stepIds: string[];
  screenFrom: number; // index of screenFromStep, or -1
  buildStep: number; // index into stepIds
  exploded: boolean;
  deep: boolean; // deep view: the current step opened up to show its hidden machinery
  onScreen: boolean; // camera swung round to face the finished page, framed as a monitor
  activeLayerId: string | null; // layer pulled forward into the inspect card
  pulse: { layers: string[]; n: number }; // layers to flash after an edit; n restarts the flash

  setBuildStep: (step: number) => void;
  toggleExploded: () => void;
  toggleDeep: () => void;
  toggleOnScreen: () => void;
  setActiveLayer: (id: string | null) => void;
  flash: (layers: string[]) => void;
};

export type BenchStore = ReturnType<typeof createBenchStore>;

function indexOfStep(stepIds: string[], id: string) {
  const i = stepIds.indexOf(id);
  if (i < 0) throw new Error(`Unknown build step "${id}". Known steps: ${stepIds.join(", ")}`);
  return i;
}

// Selectors, kept as plain functions so components and tests read state the same way.
export const canShowOnScreen = (s: Pick<BenchState, "screenFrom" | "buildStep">) =>
  s.screenFrom >= 0 && s.buildStep >= s.screenFrom;

export const hasReached = (s: Pick<BenchState, "stepIds" | "buildStep">, stepId: string) =>
  s.buildStep >= indexOfStep(s.stepIds, stepId);

export function createBenchStore({ stepIds, openOnStep, screenFromStep }: BenchConfig) {
  const screenFrom = screenFromStep ? indexOfStep(stepIds, screenFromStep) : -1;

  return createStore<BenchState>()((set) => ({
    stepIds,
    screenFrom,
    buildStep: indexOfStep(stepIds, openOnStep),
    exploded: false,
    deep: false,
    onScreen: false,
    activeLayerId: null,
    pulse: { layers: [], n: 0 },

    // Rewinding past the painted step takes the page off screen: there's nothing left to show.
    setBuildStep: (buildStep) =>
      set((s) => ({ buildStep, onScreen: s.onScreen && canShowOnScreen({ screenFrom, buildStep }) })),

    // Exploded and on-screen are different camera views; choosing one leaves the other.
    toggleExploded: () => set((s) => ({ exploded: !s.exploded, onScreen: false })),

    toggleDeep: () => set((s) => ({ deep: !s.deep, onScreen: false })),

    toggleOnScreen: () =>
      set((s) =>
        s.onScreen || !canShowOnScreen(s) ? { onScreen: false } : { onScreen: true, exploded: false, activeLayerId: null },
      ),

    setActiveLayer: (activeLayerId) => set({ activeLayerId }),

    flash: (layers) => set((s) => (layers.length ? { pulse: { layers, n: s.pulse.n + 1 } } : {})),
  }));
}
