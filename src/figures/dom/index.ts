import type { FigureModule } from "../types";
import { domTree } from "./content";
import { DomReadout } from "./DomReadout";
import { DomSandbox } from "./DomSandbox";
import { DomStage } from "./DomStage";

export const domFigure: FigureModule = {
  content: domTree,
  Stage: DomStage,
  Sandbox: DomSandbox,
  Readout: DomReadout, // its numbers follow the reader's list, not just the step
};
