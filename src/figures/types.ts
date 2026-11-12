import type { ComponentType } from "react";
import type { BuildStep, Figure } from "@/content/types";

// Everything the shared workbench needs from one figure. The workbench never imports a figure directly.
export type FigureModule = {
  content: Figure;
  Stage: ComponentType; // the isometric model; reads its state from the bench store
  Sandbox: ComponentType<{ initialCode: string }>; // the Try It Yourself editor
  Readout?: ComponentType<{ steps: BuildStep[] }>; // live numbers, if they depend on more than the step
  // Told as a guided lesson: its steps are StorySteps, and the story panel replaces the action rail.
  guided?: boolean;
  // The machine shows everything the readings strip would, so leave the strip out.
  noReadout?: boolean;
};
