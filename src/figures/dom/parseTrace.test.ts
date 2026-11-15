import { describe, expect, it } from "vitest";
import { parseLine, parseTrace } from "./parseTrace";
import { buildPage, DEFAULT_LIST, itemId, layoutTree, tokenize } from "./tree";

const page = buildPage(DEFAULT_LIST);
const labels = Object.fromEntries(layoutTree(page).map((n) => [n.id, n.label]));
const label = (id: string) => labels[id];

describe("parseTrace", () => {
  it("has one step per token, of the same kind, and ends with an empty stack", () => {
    const steps = parseTrace(page);
    expect(steps.map((s) => s.kind)).toEqual(tokenize(page).map((t) => t.kind));
    expect(steps.at(-1)?.stack).toEqual([]);
  });

  it("pushes on a start tag, pops on an end tag, and never pushes text", () => {
    const steps = parseTrace(page);
    expect(steps[0]).toMatchObject({ kind: "start", nodeId: "html", parentId: null, stack: ["html"] });
    expect(steps[2]).toMatchObject({ kind: "start", nodeId: "h1", parentId: "body", stack: ["html", "body", "h1"] });
    expect(steps[3]).toMatchObject({ kind: "text", nodeId: "t-shopping", parentId: "h1", stack: ["html", "body", "h1"] });
    expect(steps[4]).toMatchObject({ kind: "end", nodeId: "h1", stack: ["html", "body"] });
  });

  it("gives every node the parent the finished tree gives it", () => {
    const parents = Object.fromEntries(layoutTree(page).map((n) => [n.id, n.parentId]));
    for (const step of parseTrace(page)) {
      if (step.kind !== "end") expect(step.parentId).toBe(parents[step.nodeId]);
    }
  });

  it("closes a forgotten </li> itself when the next <li> opens, and builds the same tree", () => {
    const forgot = [itemId(0)];
    const steps = parseTrace(page, forgot);
    expect(steps).toHaveLength(tokenize(page, forgot).length);
    const next = steps.find((s) => s.nodeId === itemId(1) && s.kind === "start")!;
    expect(next).toMatchObject({ autoClosed: [itemId(0)], parentId: "ul", stack: ["html", "body", "ul", itemId(1)] });
    expect(steps.at(-1)?.stack).toEqual([]);
  });

  it("closes a forgotten last </li> when </ul> arrives", () => {
    const steps = parseTrace(page, [itemId(1)]);
    const endOfList = steps.find((s) => s.nodeId === "ul" && s.kind === "end")!;
    expect(endOfList).toMatchObject({ autoClosed: [itemId(1)], stack: ["html", "body"] });
  });
});

describe("parseLine", () => {
  const steps = parseTrace(page, [itemId(0)]);

  it("says what each kind of token makes the parser do", () => {
    expect(parseLine(null, label, "code")).toMatch(/stack starts empty/);
    expect(parseLine(steps[0], label, "code")).toMatch(/Start tag <html>.*it's the root.*push/);
    expect(parseLine(steps[3], label, "code")).toMatch(/Text “Shopping”.*under <h1>/);
    expect(parseLine(steps[4], label, "code")).toMatch(/pop <h1> off the stack/);
    expect(parseLine(steps.at(-1)!, label, "code")).toMatch(/tree is complete/);
  });

  it("explains the repair when a tag was left open", () => {
    const next = steps.find((s) => s.autoClosed.length)!;
    expect(parseLine(next, label, "code")).toMatch(/<li> was still open, so the parser closed it first/);
    expect(parseLine(next, label, "vibe")).toMatch(/never said goodbye/);
  });
});
