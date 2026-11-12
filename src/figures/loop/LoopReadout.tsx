"use client";

import { Readings } from "@/components/workbench/Hud";
import { useActiveRun } from "./runStore";

// The HUD follows whichever program is playing, the demo or the reader's own.
export function LoopReadout() {
  const { step } = useActiveRun();
  return <Readings readout={step.readout} status={step.status} tone={step.tone} />;
}
