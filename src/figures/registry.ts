import { boxFigure } from "./box";
import { browserFigure } from "./browser";
import { domFigure } from "./dom";
import { loopFigure } from "./loop";
import type { FigureModule } from "./types";

// Figures with a working bench, by id. Anything in the bench index but not here shows "coming soon".
const modules: Record<string, FigureModule> = Object.fromEntries(
  [browserFigure, domFigure, boxFigure, loopFigure].map((m) => [m.content.id, m]),
);

export function getFigureModule(id: string): FigureModule | undefined {
  return modules[id];
}

export const isBuilt = (id: string) => id in modules;
