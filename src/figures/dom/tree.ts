// The page Fig. 02 parses, as a tree, and a layout that gives every node a depth and a slot.

export type DomNode =
  | { id: string; kind: "element"; tag: string; children: DomNode[] }
  | { id: string; kind: "text"; text: string };

export const el = (id: string, tag: string, children: DomNode[] = []): DomNode => ({ id, kind: "element", tag, children });
export const text = (id: string, value: string): DomNode => ({ id, kind: "text", text: value });

// <html><body><h1>Shopping</h1><ul><li>Milk</li><li>Bread</li></ul></body></html>
export const shoppingList: DomNode = el("html", "html", [
  el("body", "body", [
    el("h1", "h1", [text("t-shopping", "Shopping")]),
    el("ul", "ul", [el("li-1", "li", [text("t-milk", "Milk")]), el("li-2", "li", [text("t-bread", "Bread")])]),
  ]),
]);

// The same page after `ul.appendChild(li)` adds a third item.
export const shoppingListWithEggs: DomNode = el("html", "html", [
  el("body", "body", [
    el("h1", "h1", [text("t-shopping", "Shopping")]),
    el("ul", "ul", [
      el("li-1", "li", [text("t-milk", "Milk")]),
      el("li-2", "li", [text("t-bread", "Bread")]),
      el("li-3", "li", [text("t-eggs", "Eggs")]),
    ]),
  ]),
]);

export type Token = { kind: "start" | "end" | "text"; value: string; lineBreakAfter: boolean };

// Tags that start a new line in the markup sheet, so it reads like indented source.
const BREAK_AFTER_START = new Set(["html", "body", "ul"]);
const BREAK_AFTER_END = new Set(["h1", "li", "ul", "body"]);

// Serialises a tree back into the token stream the tokenizer would have produced.
// `omitEndTagOf` drops one element's closing tag, to show the parser repairing missing markup.
export function tokenize(root: DomNode, omitEndTagOf?: string): Token[] {
  const tokens: Token[] = [];
  function visit(node: DomNode) {
    if (node.kind === "text") {
      tokens.push({ kind: "text", value: node.text, lineBreakAfter: false });
      return;
    }
    tokens.push({ kind: "start", value: `<${node.tag}>`, lineBreakAfter: BREAK_AFTER_START.has(node.tag) });
    node.children.forEach(visit);
    if (node.id !== omitEndTagOf) {
      tokens.push({ kind: "end", value: `</${node.tag}>`, lineBreakAfter: BREAK_AFTER_END.has(node.tag) });
    }
  }
  visit(root);
  return tokens;
}

export type PlacedNode = {
  id: string;
  kind: DomNode["kind"];
  label: string; // tag name or text content
  depth: number; // 0 = root
  slot: number; // position along the sibling axis; leaves take whole numbers, parents sit between children
  parentId: string | null;
};

// Leaves get consecutive slots left to right; each parent is centred over its first and last child.
export function layoutTree(root: DomNode): PlacedNode[] {
  const placed: PlacedNode[] = [];
  let nextLeaf = 0;

  function visit(node: DomNode, depth: number, parentId: string | null): number {
    const label = node.kind === "element" ? node.tag : node.text;
    const entry: PlacedNode = { id: node.id, kind: node.kind, label, depth, slot: 0, parentId };
    placed.push(entry);

    const children = node.kind === "element" ? node.children : [];
    if (children.length === 0) {
      entry.slot = nextLeaf++;
    } else {
      const slots = children.map((child) => visit(child, depth + 1, node.id));
      entry.slot = (slots[0] + slots[slots.length - 1]) / 2;
    }
    return entry.slot;
  }

  visit(root, 0, null);
  return placed;
}

export function treeStats(nodes: PlacedNode[]) {
  return {
    elements: nodes.filter((n) => n.kind === "element").length,
    texts: nodes.filter((n) => n.kind === "text").length,
    levels: Math.max(...nodes.map((n) => n.depth)) + 1,
  };
}
