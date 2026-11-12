"use client";

import { createContext, useContext, useState } from "react";
import { useStore } from "zustand";
import { createBenchStore, type BenchConfig, type BenchState, type BenchStore } from "./bench";

const BenchContext = createContext<BenchStore | null>(null);

// Gives everything inside it one figure's bench store. Key it by figure id so switching
// figures mounts a fresh store instead of carrying the last figure's step over.
export function BenchProvider({ config, children }: { config: BenchConfig; children: React.ReactNode }) {
  const [store] = useState(() => createBenchStore(config));
  return <BenchContext.Provider value={store}>{children}</BenchContext.Provider>;
}

export function useBench<T>(selector: (state: BenchState) => T): T {
  const store = useContext(BenchContext);
  if (!store) throw new Error("useBench must be used inside <BenchProvider>.");
  return useStore(store, selector);
}
