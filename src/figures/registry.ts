import { browserFigure } from "./browser";
import type { FigureModule } from "./types";

// Figures with a working bench, by id. Anything in the bench index but not here shows "coming soon".
const modules: Record<string, FigureModule> = {
  [browserFigure.content.id]: browserFigure,
};

export function getFigureModule(id: string): FigureModule | undefined {
  return modules[id];
}

export const isBuilt = (id: string) => id in modules;
