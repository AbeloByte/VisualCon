"use client";

import type { BuildStep } from "@/content/types";
import { Readings } from "@/components/workbench/Hud";
import { useBench } from "@/store/BenchProvider";
import { domTree } from "./content";
import { useListItems } from "./listStore";
import { sceneReadout } from "./scene";

// Fig. 02's readout: the current step's numbers, recounted for the reader's own list.
export function DomReadout({ steps }: { steps: BuildStep[] }) {
  const index = useBench((s) => s.buildStep);
  const items = useListItems((s) => s.items);
  const { status, tone } = steps[index];
  return <Readings readout={sceneReadout(domTree.steps[index].scene, items)} status={status} tone={tone} />;
}
