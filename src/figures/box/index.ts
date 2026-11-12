import type { FigureModule } from "../types";
import { BoxSandbox } from "./BoxSandbox";
import { BoxStage } from "./BoxStage";
import { boxModel } from "./content";

export const boxFigure: FigureModule = {
  content: boxModel,
  Stage: BoxStage,
  Sandbox: BoxSandbox,
};
