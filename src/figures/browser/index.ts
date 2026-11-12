import type { FigureModule } from "../types";
import { BrowserSandbox } from "./BrowserSandbox";
import { BrowserStage } from "./BrowserStage";
import { browserChassis } from "./content";

export const browserFigure: FigureModule = {
  content: browserChassis,
  Stage: BrowserStage,
  Sandbox: BrowserSandbox,
};
