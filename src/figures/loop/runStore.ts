"use client";

import { create } from "zustand";
import { useBench } from "@/store/BenchProvider";
import { eventLoop } from "./content";
import { DEFAULT_PROGRAM, simulate, type Line, type Snapshot } from "./sim";

// Fig. 04 plays one of two programs. The demo is the figure's own build steps, driven by the action rail.
// "Yours" is whatever the reader ran from the Try It editor, with their guess at the order; it has its own
// step counter, since its steps aren't the rail's. Running the rail again goes back to the demo.

type Yours = { program: Line[]; steps: Snapshot[]; guess: string[] };

type RunState = {
  yours: Yours | null;
  step: number;
  load: (program: Line[], guess: string[]) => void;
  setStep: (step: number) => void;
  backToDemo: () => void;
};

export const useRun = create<RunState>((set) => ({
  yours: null,
  step: 0,
  load: (program, guess) => set({ yours: { program, steps: simulate(program), guess }, step: 0 }),
  setStep: (step) => set({ step }),
  backToDemo: () => set({ yours: null, step: 0 }),
}));

export type ActiveRun = {
  mode: "demo" | "yours";
  program: Line[];
  steps: Snapshot[];
  index: number;
  step: Snapshot;
  go: (index: number) => void;
  guess: string[];
};

// Whichever program the stage, code panel and readout should show right now.
export function useActiveRun(): ActiveRun {
  const buildStep = useBench((s) => s.buildStep);
  const setBuildStep = useBench((s) => s.setBuildStep);
  const yours = useRun((s) => s.yours);
  const yourStep = useRun((s) => s.step);
  const setYourStep = useRun((s) => s.setStep);

  if (yours) {
    return { mode: "yours", program: yours.program, steps: yours.steps, index: yourStep, step: yours.steps[yourStep], go: setYourStep, guess: yours.guess };
  }
  return {
    mode: "demo",
    program: DEFAULT_PROGRAM,
    steps: eventLoop.steps,
    index: buildStep,
    step: eventLoop.steps[buildStep],
    go: setBuildStep,
    guess: [],
  };
}
