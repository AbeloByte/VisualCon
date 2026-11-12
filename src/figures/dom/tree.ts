// The page Fig. 02 parses, as a tree, and a layout that gives every node a depth and a slot.

export type DomNode =
  | { id: string; kind: "element"; tag: string; children: DomNode[] }
  | { id: string; kind: "text"; text: string };

export const el = (id: string, tag: string, children: DomNode[] = []): DomNode => ({ id, kind: "element", tag, children });
export const text = (id: string, value: string): DomNode => ({ id, kind: "text", text: value });

// --- The shopping list page ------------------------------------------------------------------

export type ListItem = { text: string; closed: boolean }; // closed = its </li> was written
export const DEFAULT_ITEMS: ListItem[] = [
  { text: "Milk", closed: true },
  { text: "Bread", closed: true },
];
export const APPENDED_ITEM = "Eggs"; // what ul.appendChild(li) adds
export const MAX_ITEMS = 4; // what fits on the bench, plus the appended one

export const itemId = (i: number) => `li-${i + 1}`;
const textId = (i: number) => `t-${i + 1}`;
export const APPENDED_ID = "li-js";

// <html><body><h1>Shopping</h1><ul><li>…</li>…</ul></body></html>
// With `append`, JavaScript has added one more <li> to the end of the list.
export function buildPage(items: ListItem[], { append = false } = {}): DomNode {
  const lis = items.map((item, i) => el(itemId(i), "li", item.text ? [text(textId(i), item.text)] : []));
  if (append) lis.push(el(APPENDED_ID, "li", [text("t-js", APPENDED_ITEM)]));
  return el("html", "html", [el("body", "body", [el("h1", "h1", [text("t-shopping", "Shopping")]), el("ul", "ul", lis)])]);
}

// Items whose closing tag the parser had to add.
export const unclosedIds = (items: ListItem[]) => items.flatMap((item, i) => (item.closed ? [] : [itemId(i)]));

// --- Tokens --------------------------------------------------------------------------------

export type Token = { kind: "start" | "end" | "text"; value: string; lineBreakAfter: boolean };

// Tags that start a new line in the markup sheet, so it reads like indented source.
const BREAK_AFTER_START = new Set(["html", "body", "ul"]);
const BREAK_AFTER_END = new Set(["h1", "li", "ul", "body"]);

// Serialises a tree back into the token stream the tokenizer would have produced.
// `omitEndTagsOf` drops those elements' closing tags, as written by someone who forgot them.
export function tokenize(root: DomNode, omitEndTagsOf: string[] = []): Token[] {
  const tokens: Token[] = [];
  function visit(node: DomNode) {
    if (node.kind === "text") {
      tokens.push({ kind: "text", value: node.text, lineBreakAfter: false });
      return;
    }
    const omitted = omitEndTagsOf.includes(node.id);
    tokens.push({ kind: "start", value: `<${node.tag}>`, lineBreakAfter: BREAK_AFTER_START.has(node.tag) });
    node.children.forEach(visit);
    if (omitted) {
      // Keep the line break the closing tag would have made.
      if (BREAK_AFTER_END.has(node.tag) && tokens.length) tokens[tokens.length - 1].lineBreakAfter = true;
    } else {
      tokens.push({ kind: "end", value: `</${node.tag}>`, lineBreakAfter: BREAK_AFTER_END.has(node.tag) });
    }
  }
  visit(root);
  return tokens;
}

// --- Layout --------------------------------------------------------------------------------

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
    leaves: Math.max(...nodes.map((n) => n.slot)) + 1,
  };
}
