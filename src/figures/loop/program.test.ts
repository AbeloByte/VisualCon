import { describe, expect, it } from "vitest";
import { eventLoop } from "./content";
import { parseProgram } from "./program";
import { DEFAULT_PROGRAM, simulate, type Line } from "./sim";

const program = (code: string) => {
  const r = parseProgram(code);
  if (!r.ok) throw new Error(r.error);
  return r.program;
};
const output = (code: string) => simulate(program(code)).at(-1)!.machine.output.join(" ");

describe("parseProgram", () => {
  it("reads the Try It code as the demo program", () => {
    expect(program(eventLoop.tryIt.code)).toEqual<Line[]>(DEFAULT_PROGRAM.map((l) => (l.kind === "timeout" ? { ...l, delay: 0 } : l)));
  });

  it("accepts the usual variations: quotes, semicolons, braces, spacing, comments", () => {
    const code = `
      // warm up
      console.log('A')
      setTimeout(() => { console.log(\`B\`); }, 10);
      Promise.resolve().then( () => console.log("C") );
      queueMicrotask(() => console.log("E"));
    `;
    expect(program(code)).toEqual<Line[]>([
      { kind: "log", value: "A" },
      { kind: "timeout", value: "B", delay: 10 },
      { kind: "then", value: "C" },
      { kind: "queue", value: "E" },
    ]);
  });

  it("names the line it can't run", () => {
    const r = parseProgram(`console.log("A");\nfetch("/api");`);
    expect(r.ok).toBe(false);
    expect(!r.ok && r.error).toMatch(/^Line 2: "fetch\("\/api"\)"/);
  });

  it("keeps values short and programs small", () => {
    expect(parseProgram(`console.log("TOOLONG")`)).toMatchObject({ ok: false, error: /6 characters/ });
    expect(parseProgram(Array(9).fill(`console.log("A")`).join("\n"))).toMatchObject({ ok: false, error: /8 lines/ });
    expect(parseProgram("  \n// only a comment")).toMatchObject({ ok: false, error: /Nothing to run/ });
  });
});

describe("programs the reader might try", () => {
  it("queueMicrotask and .then share one queue, in the order they were written", () => {
    expect(output(`queueMicrotask(() => console.log("Q"))\nPromise.resolve().then(() => console.log("P"))`)).toBe("Q P");
  });

  it("timers go off shortest first, whatever order they were set in", () => {
    expect(output(`setTimeout(() => console.log("S"), 50)\nsetTimeout(() => console.log("F"), 0)\nsetTimeout(() => console.log("M"), 10)`)).toBe("F M S");
  });

  it("a 0 ms timer still loses to a microtask written after it", () => {
    expect(output(`setTimeout(() => console.log("T"), 0)\nqueueMicrotask(() => console.log("M"))\nconsole.log("S")`)).toBe("S M T");
  });
});
