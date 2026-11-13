import type { FigureModule } from "../types";
import { trip } from "./content";
import { TripBench } from "./TripStage";
import { TripSandbox } from "./TripSandbox";

export const tripFigure: FigureModule = {
  content: trip,
  Stage: TripBench,
  Sandbox: TripSandbox,
};
