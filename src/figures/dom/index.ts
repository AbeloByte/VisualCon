import { StaticCode } from "@/components/workbench/StaticCode";
import type { FigureModule } from "../types";
import { domTree } from "./content";
import { DomStage } from "./DomStage";

export const domFigure: FigureModule = {
  content: domTree,
  Stage: DomStage,
  Sandbox: StaticCode, // the live sandbox arrives in step 3
};
