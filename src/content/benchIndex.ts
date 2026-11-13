import type { FigureRef, FigureSection, Track } from "./types";

// The curriculum, in teaching order: tracks, each split into parts, each holding figures.
// A figure here without a module in the registry shows "coming soon".

const foundations: FigureSection[] = [
  {
    kicker: "Intro",
    name: "Start here",
    tag: "Web",
    figures: [
      { id: "trip", number: "00", title: "The Trip", subtitle: "how a page reaches you" },
      { id: "browser", number: "01", title: "The Browser Chassis", subtitle: "url in, pixels out" },
    ],
  },
  {
    kicker: "Part 1",
    name: "HTML skeleton",
    tag: "HTML",
    figures: [{ id: "dom", number: "02", title: "The DOM Tree", subtitle: "markup becomes a tree" }],
  },
  {
    kicker: "Part 2",
    name: "CSS paint + layout",
    tag: "CSS",
    figures: [{ id: "box-model", number: "03", title: "The Box Model", subtitle: "every element is a box" }],
  },
  {
    kicker: "Part 3",
    name: "JavaScript runtime",
    tag: "JS",
    figures: [{ id: "event-loop", number: "04", title: "The Event Loop", subtitle: "one thread, one queue" }],
  },
];

// Only Foundations so far. Libraries, Frameworks and the rest join here as tracks of their own.
export const tracks: Track[] = [{ id: "foundations", title: "Foundations", sections: foundations }];

export const allFigures: FigureRef[] = tracks.flatMap((t) => t.sections.flatMap((s) => s.figures));

export function findFigureRef(id: string): FigureRef | undefined {
  return allFigures.find((f) => f.id === id);
}

// The track a figure belongs to, so the sidebar can show the course you're in.
export function trackOf(id: string): Track {
  return tracks.find((t) => t.sections.some((s) => s.figures.some((f) => f.id === id))) ?? tracks[0];
}
