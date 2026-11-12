// The page the browser figure builds, as written in its Try It Yourself sandbox.
// Pure functions only: parsing the reader's markup and working out what an edit re-runs.

export type PageSource = { heading: string; text: string; color: string };

export const DEFAULT_PAGE: PageSource = {
  heading: "Hello, bench",
  text: "Painted in one frame.",
  color: "royalblue",
};

export type ParseResult = { ok: true; page: PageSource } | { ok: false; error: string };

// In the browser, ask CSS itself whether a colour is real.
const browserKnowsColor = (value: string) => typeof CSS !== "undefined" && CSS.supports("color", value);

// Reads the three values the bench understands out of the reader's markup. Deliberately tiny:
// one <h1>, one <p> with an inline colour. Anything else gets a plain-language error.
export function parsePageSource(code: string, isColor: (value: string) => boolean = browserKnowsColor): ParseResult {
  const src = code.replace(/<!--[\s\S]*?-->/g, "");

  const h1 = src.match(/<h1>([^<]*)<\/h1>/);
  if (!h1) return { ok: false, error: "Can't find a complete <h1>…</h1>." };

  const p = src.match(/<p\s+style="\s*color:\s*([^";]+?)\s*;?\s*">([^<]*)<\/p>/);
  if (!p) return { ok: false, error: 'Can\'t find a complete <p style="color: …">…</p>.' };

  const color = p[1].trim();
  if (!isColor(color)) return { ok: false, error: `"${color}" isn't a colour CSS knows.` };

  return { ok: true, page: { heading: h1[1].trim(), text: p[2].replace(/\s+/g, " ").trim(), color } };
}

// What kind of edit this was: text edits rebuild the tree and everything after it;
// a colour edit only touches the styles and the paint.
export type EditKind = "text" | "color" | "none";

export function classifyEdit(before: PageSource, after: PageSource): EditKind {
  const textChanged = before.heading !== after.heading || before.text !== after.text;
  if (textChanged) return "text";
  return before.color !== after.color ? "color" : "none";
}

// Stage layers each kind of edit re-runs (ids from ./layers).
export const RERUNS: Record<EditKind, string[]> = {
  text: ["network", "dom", "layout", "pixels"],
  color: ["network", "cssom", "pixels"],
  none: [],
};
