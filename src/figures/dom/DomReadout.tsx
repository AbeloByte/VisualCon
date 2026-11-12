"use client";

import type { BuildStep } from "@/content/types";
import { Readings } from "@/components/workbench/Hud";
import { useBench } from "@/store/BenchProvider";
import { domTree } from "./content";
import { useShoppingList } from "./listStore";
import { sceneReadout, sceneStatus } from "./scene";

// Fig. 02's readout: the current step's numbers and status, recounted for the reader's own list.
export function DomReadout({ steps }: { steps: BuildStep[] }) {
  const index = useBench((s) => s.buildStep);
  const list = useShoppingList((s) => s.list);
  const { status, tone } = steps[index];
  const { scene } = domTree.steps[index];
  return <Readings readout={sceneReadout(scene, list)} status={sceneStatus(scene, list, status)} tone={tone} />;
}
