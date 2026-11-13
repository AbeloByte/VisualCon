import type { Metadata } from "next";
import { findFigureRef } from "@/content/benchIndex";

// Each finished figure has its own small page file under app/fig/<id>/, importing only its own figure, so
// opening one figure never downloads the code for the others. (One shared [id] page would bundle them all.)
// app/fig/[id] is left for figures still on the drawing board, and for 404s.
export function figureMetadata(id: string): Metadata {
  const fig = findFigureRef(id);
  return fig ? { title: `Fig. ${fig.number} · ${fig.title} — VisualCon` } : {};
}
