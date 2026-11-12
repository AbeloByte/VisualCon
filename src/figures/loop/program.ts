import type { Line } from "./sim";

// Reads the Try It editor into a program the bench can run. It knows four shapes of line, each logging one
// short value; blank lines and // comments are skipped. Anything else is reported by line number, so the
// reader knows exactly what to fix.

export const LIMITS = { lines: 8, value: 6 };

const STR = String.raw`(["'\x60])([^"'\x60]{1,${LIMITS.value}})\1`; // "A", 'A' or `A`, up to 6 characters
const LOG = String.raw`console\.log\(\s*${STR}\s*\)`;
const ARROW = String.raw`\(\s*\)\s*=>\s*\{?\s*${LOG}\s*;?\s*\}?`; // () => console.log("A"), braces optional

const SHAPES: { kind: Line["kind"]; re: RegExp }[] = [
  { kind: "log", re: new RegExp(String.raw`^${LOG}$`) },
  { kind: "timeout", re: new RegExp(String.raw`^setTimeout\(\s*${ARROW}\s*(?:,\s*(\d{1,5})\s*)?\)$`) },
  { kind: "then", re: new RegExp(String.raw`^Promise\.resolve\(\s*\)\s*\.then\(\s*${ARROW}\s*\)$`) },
  { kind: "queue", re: new RegExp(String.raw`^queueMicrotask\(\s*${ARROW}\s*\)$`) },
];

export type ParseResult = { ok: true; program: Line[] } | { ok: false; error: string };

const HELP = "The bench runs console.log, setTimeout, Promise.resolve().then and queueMicrotask, each logging a short value.";

export function parseProgram(code: string): ParseResult {
  const program: Line[] = [];
  const lines = code.split("\n");

  for (let n = 0; n < lines.length; n++) {
    const text = lines[n].trim().replace(/;$/, "").trim();
    if (!text || text.startsWith("//")) continue;

    const match = SHAPES.map(({ kind, re }) => ({ kind, m: text.match(re) })).find(({ m }) => m);
    if (!match?.m) {
      const tooLong = /console\.log\(\s*(["'`])[^"'`]{7,}\1/.test(text);
      return {
        ok: false,
        error: tooLong
          ? `Line ${n + 1}: keep logged values to ${LIMITS.value} characters, so they fit on a tile.`
          : `Line ${n + 1}: "${text.length > 40 ? `${text.slice(0, 40)}…` : text}" isn't something this bench can run. ${HELP}`,
      };
    }

    const [, , value, delay] = match.m;
    program.push(match.kind === "timeout" ? { kind: "timeout", value, delay: Number(delay ?? 0) } : { kind: match.kind, value });
  }

  if (program.length === 0) return { ok: false, error: `Nothing to run yet. ${HELP}` };
  if (program.length > LIMITS.lines) return { ok: false, error: `Keep it to ${LIMITS.lines} lines, so the queues stay readable.` };
  return { ok: true, program };
}

// Every value the program will print, in the order it's written: the cards the reader puts in order.
export const valuesOf = (program: Line[]) => program.map((l) => l.value);
