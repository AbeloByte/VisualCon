import type { FigureRef, FigureSection } from "./types";

// The curriculum, in teaching order. A figure here without a module in the registry shows "coming soon".
export const benchIndex: FigureSection[] = [
  {
    label: "Start here",
    figures: [{ id: "browser", number: "01", title: "The Browser Chassis", subtitle: "url in, pixels out" }],
  },
  {
    label: "Part 1 · HTML skeleton",
    figures: [{ id: "dom", number: "02", title: "The DOM Tree", subtitle: "markup becomes a tree" }],
  },
  {
    label: "Part 2 · CSS paint + layout",
    figures: [{ id: "box-model", number: "03", title: "The Box Model", subtitle: "every element is a box" }],
  },
  {
    label: "Part 3 · JavaScript runtime",
    figures: [{ id: "event-loop", number: "04", title: "The Event Loop", subtitle: "one thread, one queue" }],
  },
];

export const allFigures: FigureRef[] = benchIndex.flatMap((s) => s.figures);

export function findFigureRef(id: string): FigureRef | undefined {
  return allFigures.find((f) => f.id === id);
}
