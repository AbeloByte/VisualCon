import { describe, expect, it } from "vitest";
import { project } from "@/lib/isoProjection";
import { describeNode } from "./describe";
import { sceneReadout, sceneStatus, type DomScene } from "./scene";
import { parseList } from "./source";
import { buildPage, DEFAULT_LIST, el, layoutTree, querySelectorAll, text, tokenize, treeStats, unclosedIds, type ListItem } from "./tree";

const page = buildPage(DEFAULT_LIST);
const byId = (nodes: ReturnType<typeof layoutTree>) => Object.fromEntries(nodes.map((n) => [n.id, n]));

describe("layoutTree", () => {
  it("gives leaves consecutive slots and centres parents over their children", () => {
    const n = byId(layoutTree(page));
    expect([n["t-shopping"].slot, n["t-1"].slot, n["t-2"].slot]).toEqual([0, 1, 2]);
    expect(n["ul"].slot).toBe(1.5);
    expect(n["body"].slot).toBe(0.75);
    expect(n["html"].slot).toBe(n["body"].slot);
  });

  it("records each node's depth, parent and attributes", () => {
    const n = byId(layoutTree(page));
    expect(n["html"]).toMatchObject({ depth: 0, parentId: null });
    expect(n["li-2"]).toMatchObject({ depth: 3, parentId: "ul", attrs: { class: "done" } });
    expect(n["t-2"]).toMatchObject({ depth: 4, parentId: "li-2", label: "Bread", kind: "text" });
  });

  it("treats an empty element as a leaf", () => {
    const n = byId(layoutTree(el("p", "p", [el("br", "br"), text("t", "hi")])));
    expect([n["br"].slot, n["t"].slot, n["p"].slot]).toEqual([0, 1, 0.5]);
  });

  it("counts elements, text nodes, levels and leaves", () => {
    expect(treeStats(layoutTree(page))).toEqual({ elements: 6, texts: 3, levels: 5, leaves: 3 });
  });

  it("slides the list over when appendChild adds an item", () => {
    const before = byId(layoutTree(page));
    const after = byId(layoutTree(buildPage(DEFAULT_LIST, { append: true })));
    expect(after["t-js"]).toMatchObject({ slot: 3, label: "Eggs" });
    expect(after["ul"].slot).toBeGreaterThan(before["ul"].slot);
  });
});

describe("tokenize", () => {
  it("emits a start tag, children, then an end tag for every element", () => {
    const tokens = tokenize(page);
    expect(tokens).toHaveLength(15);
    expect(tokens.slice(0, 5).map((t) => t.value)).toEqual(["<html>", "<body>", "<h1>", "Shopping", "</h1>"]);
    expect(tokens.at(-1)).toMatchObject({ kind: "end", value: "</html>" });
  });

  it("keeps attributes inside their start tag token", () => {
    const values = tokenize(page).map((t) => t.value);
    expect(values).toContain('<ul id="list">');
    expect(values).toContain('<li class="done">');
  });

  it("can leave out closing tags, keeping the line breaks", () => {
    const tokens = tokenize(page, ["li-1"]);
    expect(tokens).toHaveLength(14);
    const lines = tokens.reduce<string[]>((acc, t) => {
      acc[acc.length - 1] += t.value;
      if (t.lineBreakAfter) acc.push("");
      return acc;
    }, [""]);
    expect(lines).toContain("<li>Milk");
  });
});

describe("parseList", () => {
  const plain = (items: ListItem[]) => ({ ok: true, list: { attrs: {}, items } });

  it("reads items and attributes, trimming whitespace", () => {
    const code = '<ul id="list">\n  <li> Milk </li>\n  <li class="done">Bread</li>\n</ul>';
    expect(parseList(code)).toEqual({ ok: true, list: DEFAULT_LIST });
  });

  it("accepts a missing </li> and marks the item unclosed, like a browser", () => {
    const result = parseList("<ul><li>Milk<li>Bread</li></ul>");
    expect(result).toEqual(plain([{ text: "Milk", closed: false }, { text: "Bread", closed: true }]));
    expect(result.ok && unclosedIds(result.list.items)).toEqual(["li-1"]);
  });

  it("allows an empty list and empty items", () => {
    expect(parseList("<ul></ul>")).toEqual(plain([]));
    expect(parseList("<ul><li></li></ul>")).toEqual(plain([{ text: "", closed: true }]));
  });

  it("explains what's wrong instead of guessing", () => {
    expect(parseList("<li>Milk</li>")).toMatchObject({ ok: false, error: expect.stringContaining("<ul>") });
    expect(parseList("<ul>Milk<li>Bread</li></ul>")).toMatchObject({ ok: false, error: expect.stringContaining("inside an <li>") });
    expect(parseList("<ul><li><b>Milk</b></li></ul>")).toMatchObject({ ok: false, error: expect.stringContaining("plain text") });
    expect(parseList("<ul><li>a</li><li>b</li><li>c</li><li>d</li><li>e</li></ul>")).toMatchObject({ ok: false, error: expect.stringContaining("fits 4") });
    expect(parseList("<ul><li>a very long shopping item</li></ul>")).toMatchObject({ ok: false, error: expect.stringContaining("characters") });
  });

  it('only reads id and class, written as name="value"', () => {
    expect(parseList('<ul><li style="x">Milk</li></ul>')).toMatchObject({ ok: false, error: expect.stringContaining("id and class") });
    expect(parseList("<ul><li class=done>Milk</li></ul>")).toMatchObject({ ok: false, error: expect.stringContaining('name="value"') });
    expect(parseList('<ul id="my list"></ul>')).toMatchObject({ ok: false, error: expect.stringContaining("no spaces") });
  });
});

describe("querySelectorAll", () => {
  it("finds elements by tag, #id and .class in document order", () => {
    expect(querySelectorAll(page, "li")).toEqual(["li-1", "li-2"]);
    expect(querySelectorAll(page, "#list")).toEqual(["ul"]);
    expect(querySelectorAll(page, ".done")).toEqual(["li-2"]);
    expect(querySelectorAll(page, ".missing")).toEqual([]);
  });

  it("matches one class out of several", () => {
    const tree = buildPage({ attrs: {}, items: [{ text: "Tea", closed: true, attrs: { class: "hot done" } }] });
    expect(querySelectorAll(tree, ".done")).toEqual(["li-1"]);
  });
});

describe("describeNode", () => {
  it("finds parent, children and siblings", () => {
    expect(describeNode(page, "ul")).toMatchObject({
      name: "<ul>",
      depth: 2,
      parent: "<body>",
      children: ["<li>", "<li>"],
      siblings: ["<h1>"],
    });
  });

  it("writes the JavaScript that reaches each node", () => {
    expect(describeNode(page, "html")!.path).toBe("document.documentElement");
    expect(describeNode(page, "ul")!.path).toBe('document.querySelector("ul")');
    expect(describeNode(page, "li-1")!.path).toBe('document.querySelector("ul").children[0]');
    expect(describeNode(page, "li-2")!.path).toBe('document.querySelector(".done")');
    expect(describeNode(page, "t-2")!.path).toBe('document.querySelector(".done").firstChild');
  });

  it("uses an id when the tag isn't unique", () => {
    const tree = buildPage({ attrs: {}, items: [{ text: "Tea", closed: true, attrs: { id: "tea" } }, { text: "Jam", closed: true }] });
    expect(describeNode(tree, "li-1")!.path).toBe('document.getElementById("tea")');
  });

  it("lists an element's attributes", () => {
    expect(describeNode(page, "ul")!.attributes).toEqual(['id="list"']);
    expect(describeNode(page, "h1")!.attributes).toEqual([]);
  });

  it("tells each node's role in both lenses", () => {
    expect(describeNode(page, "t-1")!.role.vibe).toBe("What <li> says out loud. Words belong to whoever said them.");
    expect(describeNode(page, "h1")!.role.vibe).toBe("Child of <body>, sibling of <ul>, parent of “Shopping”.");
    expect(describeNode(page, "ul")!.role.code).toBe("An element node with 2 children and 1 sibling.");
    expect(describeNode(page, "li-1")!.role.code).toBe("An element node with 1 child and 1 sibling.");
  });

  it("returns null for ids that aren't in the tree", () => {
    expect(describeNode(page, "nope")).toBeNull();
  });
});

describe("sceneReadout", () => {
  const reveal = (r: DomScene["reveal"]): DomScene => ({
    sheet: "none",
    elements: "tree",
    texts: true,
    attributes: false,
    query: false,
    appended: false,
    reveal: r,
  });
  const all = reveal({ tokens: true, nodes: "all", depth: "all" });
  const values = (scene: DomScene, items = DEFAULT_LIST.items) => sceneReadout(scene, { ...DEFAULT_LIST, items }).map((r) => r.value);

  it("only reveals what the step has worked out", () => {
    expect(values(reveal({ tokens: false, nodes: "none", depth: "none" }))).toEqual(["—", "0", "0"]);
    expect(values(reveal({ tokens: true, nodes: "elements", depth: "elements" }))).toEqual(["15", "6", "4"]);
    expect(values(all)).toEqual(["15", "9", "5"]);
  });

  it("follows the reader's list and the missing tags", () => {
    // <html> <body> <h1> Shopping </h1> <ul> <li> Tea </ul> </body> </html>: 11 tokens, no </li>.
    expect(values(all, [{ text: "Tea", closed: false }])).toEqual(["11", "7", "5"]);
  });

  it("doesn't count appended nodes as tokens: the HTML file didn't change", () => {
    expect(values({ ...all, appended: true })).toEqual(["15", "11", "5"]);
  });

  it("reports the query's matches in the status, following the reader's classes", () => {
    const status = (scene: DomScene, items = DEFAULT_LIST.items) => sceneStatus(scene, { ...DEFAULT_LIST, items }, "TREE BUILT");
    const queried = { ...all, query: true };
    expect(status(all)).toBe("TREE BUILT");
    expect(status(queried)).toBe("1 MATCH");
    expect(status(queried, DEFAULT_LIST.items.map((item) => ({ ...item, attrs: { class: "done" } })))).toBe("2 MATCHES");
    expect(status(queried, [{ text: "Tea", closed: true }])).toBe("0 MATCHES");
  });
});

describe("project", () => {
  it("sends u up-right, v down-right and z straight up", () => {
    const origin = project(0, 0, 0);
    const u = project(10, 0, 0);
    const v = project(0, 10, 0);
    expect(u.x).toBeGreaterThan(origin.x);
    expect(u.y).toBeLessThan(origin.y);
    expect(v.x).toBeGreaterThan(origin.x);
    expect(v.y).toBeGreaterThan(origin.y);
    expect(project(0, 0, 10)).toEqual({ x: 0, y: -10 });
  });

  it("turns the floor for the turntable but keeps heights upright", () => {
    expect(project(30, -20, 5, 0)).toEqual(project(30, -20, 5));
    expect(project(30, -20, 0, 25)).not.toEqual(project(30, -20));
    expect(project(0, 0, 10, 25)).toEqual({ x: 0, y: -10 }); // the centre and the vertical don't move
  });
});
