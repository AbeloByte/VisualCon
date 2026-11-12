import { describe, expect, it } from "vitest";
import { classifyEdit, DEFAULT_PAGE, parsePageSource } from "./source";

// jsdom can't judge colours, so tests use a fixed list instead of CSS.supports.
const isColor = (value: string) => ["royalblue", "crimson", "#16a34a"].includes(value);
const markup = (heading: string, color: string, text: string) =>
  `<h1>${heading}</h1>  <!-- one DOM node -->\n<p style="color: ${color}">\n  ${text}</p>`;

describe("parsePageSource", () => {
  it("reads the heading, colour and paragraph", () => {
    expect(parsePageSource(markup("Hello, bench", "royalblue", "Painted in one frame."), isColor)).toEqual({
      ok: true,
      page: DEFAULT_PAGE,
    });
  });

  it("ignores comments and collapses whitespace in the paragraph", () => {
    const result = parsePageSource(markup("Hi", "#16a34a", "lots   of\n  space"), isColor);
    expect(result).toEqual({ ok: true, page: { heading: "Hi", text: "lots of space", color: "#16a34a" } });
  });

  it("accepts a trailing semicolon in the style", () => {
    const result = parsePageSource('<h1>A</h1><p style="color: crimson;">B</p>', isColor);
    expect(result.ok && result.page.color).toBe("crimson");
  });

  it("explains a missing </h1>", () => {
    expect(parsePageSource('<h1>Hello<p style="color: crimson">B</p>', isColor)).toEqual({
      ok: false,
      error: "Can't find a complete <h1>…</h1>.",
    });
  });

  it("explains a missing styled paragraph", () => {
    const result = parsePageSource("<h1>Hello</h1><p>no style</p>", isColor);
    expect(result.ok).toBe(false);
  });

  it("rejects colours CSS doesn't know", () => {
    expect(parsePageSource(markup("A", "notacolour", "B"), isColor)).toEqual({
      ok: false,
      error: '"notacolour" isn\'t a colour CSS knows.',
    });
  });
});

describe("classifyEdit", () => {
  it("calls a heading or text change a text edit, even if the colour changed too", () => {
    expect(classifyEdit(DEFAULT_PAGE, { ...DEFAULT_PAGE, heading: "New" })).toBe("text");
    expect(classifyEdit(DEFAULT_PAGE, { ...DEFAULT_PAGE, text: "New", color: "crimson" })).toBe("text");
  });

  it("calls a colour-only change a colour edit", () => {
    expect(classifyEdit(DEFAULT_PAGE, { ...DEFAULT_PAGE, color: "crimson" })).toBe("color");
  });

  it("notices when nothing changed", () => {
    expect(classifyEdit(DEFAULT_PAGE, { ...DEFAULT_PAGE })).toBe("none");
  });
});
