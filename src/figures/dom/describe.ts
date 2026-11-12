import type { Lensed } from "@/content/types";
import type { DomNode } from "./tree";

// Everything the inspect card says about one node, worked out from the tree itself.
export type NodeInfo = {
  id: string;
  kind: DomNode["kind"];
  name: string; // "<ul>" or “Milk”
  depth: number;
  parent: string | null;
  children: string[];
  siblings: string[];
  attributes: string[]; // e.g. ['id="list"']
  path: string; // JavaScript that reaches this node
  role: Lensed;
};

const nameOf = (node: DomNode) => (node.kind === "element" ? `<${node.tag}>` : `“${node.text}”`);
const PLURALS: Record<string, string> = { child: "children", sibling: "siblings" };
const plural = (n: number, word: string) => `${n} ${n === 1 ? word : PLURALS[word]}`;
const list = (names: string[]) => (names.length <= 1 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);

// How many elements use each tag and each class, so a path only uses selectors that pick one node.
function countSelectors(root: DomNode, counts = new Map<string, number>()) {
  if (root.kind === "element") {
    const bump = (key: string) => counts.set(key, (counts.get(key) ?? 0) + 1);
    bump(root.tag);
    (root.attrs.class ?? "").split(/\s+/).filter(Boolean).forEach((c) => bump(`.${c}`));
    root.children.forEach((c) => countSelectors(c, counts));
  }
  return counts;
}

export function describeNode(root: DomNode, id: string): NodeInfo | null {
  const counts = countSelectors(root);
  const unique = (selector: string) => counts.get(selector) === 1;

  // The shortest everyday way to reach an element: a shortcut, a unique tag, id or class, or an index under its parent.
  function pathOf(node: DomNode, parentPath: string, parent: DomNode | null): string {
    if (node.kind === "text") return `${parentPath}.firstChild`;
    if (node.tag === "html") return "document.documentElement";
    if (node.tag === "body") return "document.body";
    if (unique(node.tag)) return `document.querySelector("${node.tag}")`;
    if (node.attrs.id) return `document.getElementById("${node.attrs.id}")`;
    const uniqueClass = (node.attrs.class ?? "").split(/\s+/).find((c) => c && unique(`.${c}`));
    if (uniqueClass) return `document.querySelector(".${uniqueClass}")`;
    const elementSiblings = parent && parent.kind === "element" ? parent.children.filter((c) => c.kind === "element") : [];
    return `${parentPath}.children[${elementSiblings.indexOf(node)}]`;
  }

  function find(node: DomNode, parent: DomNode | null, parentPath: string, depth: number): NodeInfo | null {
    const path = pathOf(node, parentPath, parent);
    if (node.id === id) return info(node, parent, depth, path);
    if (node.kind === "text") return null;
    for (const child of node.children) {
      const hit = find(child, node, path, depth + 1);
      if (hit) return hit;
    }
    return null;
  }

  return find(root, null, "", 0);
}

function info(node: DomNode, parent: DomNode | null, depth: number, path: string): NodeInfo {
  const children = node.kind === "element" ? node.children.map(nameOf) : [];
  const siblings = parent && parent.kind === "element" ? parent.children.filter((c) => c !== node).map(nameOf) : [];
  const parentName = parent ? nameOf(parent) : null;
  const attributes = node.kind === "element" ? Object.entries(node.attrs).map(([name, value]) => `${name}="${value}"`) : [];

  const role: Lensed =
    node.kind === "text"
      ? {
          code: `A text node: the words inside ${parentName}. Text nodes never have children.`,
          vibe: `What ${parentName} says out loud. Words belong to whoever said them.`,
        }
      : !parent
        ? {
            code: `The root element node. Every other node descends from it: ${plural(children.length, "child")} directly.`,
            vibe: "The eldest. Everyone on the page descends from html.",
          }
        : {
            code: `An element node with ${plural(children.length, "child")}${siblings.length ? ` and ${plural(siblings.length, "sibling")}` : ""}.`,
            vibe: `Child of ${parentName}${siblings.length ? `, sibling of ${list(siblings)}` : ""}${
              children.length ? `, parent of ${list(children)}` : ""
            }.`,
          };

  return { id: node.id, kind: node.kind, name: nameOf(node), depth, parent: parentName, children, siblings, attributes, path, role };
}
