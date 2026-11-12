import { describe, expect, it } from "vitest";
import { project } from "@/lib/isoProjection";
import { el, layoutTree, shoppingList, shoppingListWithEggs, text, tokenize, treeStats } from "./tree";

const byId = (nodes: ReturnType<typeof layoutTree>) => Object.fromEntries(nodes.map((n) => [n.id, n]));

describe("layoutTree", () => {
  it("gives leaves consecutive slots and centres parents over their children", () => {
    const n = byId(layoutTree(shoppingList));
    expect([n["t-shopping"].slot, n["t-milk"].slot, n["t-bread"].slot]).toEqual([0, 1, 2]);
    expect(n["ul"].slot).toBe(1.5);
    expect(n["body"].slot).toBe(0.75);
    expect(n["html"].slot).toBe(n["body"].slot);
  });

  it("records each node's depth and parent", () => {
    const n = byId(layoutTree(shoppingList));
    expect(n["html"]).toMatchObject({ depth: 0, parentId: null });
    expect(n["li-2"]).toMatchObject({ depth: 3, parentId: "ul" });
    expect(n["t-bread"]).toMatchObject({ depth: 4, parentId: "li-2", label: "Bread", kind: "text" });
  });

  it("treats an empty element as a leaf", () => {
    const n = byId(layoutTree(el("p", "p", [el("br", "br"), text("t", "hi")])));
    expect([n["br"].slot, n["t"].slot, n["p"].slot]).toEqual([0, 1, 0.5]);
  });

  it("counts elements, text nodes and levels", () => {
    expect(treeStats(layoutTree(shoppingList))).toEqual({ elements: 6, texts: 3, levels: 5 });
  });
});

describe("tokenize", () => {
  it("emits a start tag, children, then an end tag for every element", () => {
    const tokens = tokenize(shoppingList);
    expect(tokens).toHaveLength(15);
    expect(tokens.slice(0, 5).map((t) => t.value)).toEqual(["<html>", "<body>", "<h1>", "Shopping", "</h1>"]);
    expect(tokens.at(-1)).toMatchObject({ kind: "end", value: "</html>" });
  });

  it("can leave out one closing tag", () => {
    const tokens = tokenize(shoppingList, "li-1");
    expect(tokens).toHaveLength(14);
    expect(tokens.map((t) => t.value).join("")).toContain("<li>Milk<li>Bread</li>");
  });

  it("breaks lines like indented source", () => {
    const lines = tokenize(shoppingList)
      .reduce<string[]>((acc, t) => {
        acc[acc.length - 1] += t.value;
        if (t.lineBreakAfter) acc.push("");
        return acc;
      }, [""])
      .filter(Boolean);
    expect(lines).toEqual(["<html>", "<body>", "<h1>Shopping</h1>", "<ul>", "<li>Milk</li>", "<li>Bread</li>", "</ul>", "</body>", "</html>"]);
  });
});

describe("appendChild", () => {
  it("adds a third list item and slides the list over to make room", () => {
    const before = byId(layoutTree(shoppingList));
    const after = byId(layoutTree(shoppingListWithEggs));
    expect(treeStats(layoutTree(shoppingListWithEggs))).toEqual({ elements: 7, texts: 4, levels: 5 });
    expect(after["t-eggs"].slot).toBe(3);
    expect(after["ul"].slot).toBeGreaterThan(before["ul"].slot);
  });
});

describe("project", () => {
  it("sends u up-right, v down-right and z straight up", () => {
    const origin = project(0, 0, 0);
    const u = project(10, 0, 0);
    const v = project(0, 10, 0);
    const z = project(0, 0, 10);
    expect(u.x).toBeGreaterThan(origin.x);
    expect(u.y).toBeLessThan(origin.y);
    expect(v.x).toBeGreaterThan(origin.x);
    expect(v.y).toBeGreaterThan(origin.y);
    expect(z).toEqual({ x: 0, y: -10 });
  });
});
