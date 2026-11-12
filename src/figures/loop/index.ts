import type { FigureModule } from "../types";
import { eventLoop } from "./content";
import { LoopReadout } from "./LoopReadout";
import { LoopSandbox } from "./LoopSandbox";
import { LoopStage } from "./LoopStage";

export const loopFigure: FigureModule = {
  content: eventLoop,
  Stage: LoopStage,
  Sandbox: LoopSandbox,
  Readout: LoopReadout, // follows the reader's own program too, not just the rail
  guided: true,
  noReadout: true, // the queues hold visible tiles and the program panel has the console
};
