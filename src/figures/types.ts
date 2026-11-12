import type { ComponentType } from "react";
import type { Figure } from "@/content/types";

// Everything the shared workbench needs from one figure. The workbench never imports a figure directly.
export type FigureModule = {
  content: Figure;
  Stage: ComponentType; // the isometric model; reads its state from the bench store
  Sandbox: ComponentType<{ initialCode: string }>; // the Try It Yourself editor
};
