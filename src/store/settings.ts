import { create } from "zustand";
import type { Lens } from "@/content/types";

// App-wide reading preferences. These carry across figures; per-figure state lives in the bench store.
type SettingsState = {
  lens: Lens;
  setLens: (lens: Lens) => void;
};

export const useSettings = create<SettingsState>((set) => ({
  lens: "code",
  setLens: (lens) => set({ lens }),
}));

export const useLens = () => useSettings((s) => s.lens);
