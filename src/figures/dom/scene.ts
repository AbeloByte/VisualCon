import type { Reading } from "@/content/types";
import { buildPage, itemId, layoutTree, tokenize, treeStats, unclosedIds, type ListItem } from "./tree";

// What the stage shows, and which numbers the readout reveals, once a step has run.
export type DomScene = {
  sheet: "none" | "plain" | "tokens"; // the raw markup lying on the bench
  elements: "none" | "row" | "tree"; // row = made but not yet linked into the tree
  texts: boolean;
  appended: boolean; // JavaScript has run ul.appendChild(li)
  forgetFirstEnd?: boolean; // the first </li> is missing from the markup
  reveal: { tokens: boolean; nodes: "none" | "elements" | "all"; depth: "none" | "elements" | "all" };
};

// The page a scene is drawn from, built from the reader's list items.
export function sceneTree(scene: DomScene, items: ListItem[]) {
  const unclosed = new Set(unclosedIds(items));
  if (scene.forgetFirstEnd && items.length > 0) unclosed.add(itemId(0));
  return {
    loaded: buildPage(items), // what the HTML file says
    tree: buildPage(items, { append: scene.appended }), // what's in memory now
    unclosed: [...unclosed], // elements whose </li> the parser had to add
  };
}

// Readout numbers for a scene. Tokens count the markup as written, so appendChild doesn't change them.
export function sceneReadout(scene: DomScene, items: ListItem[]): Reading[] {
  const { loaded, tree, unclosed } = sceneTree(scene, items);
  const nodes = layoutTree(tree);
  const stats = treeStats(nodes);
  const elementLevels = Math.max(...nodes.filter((n) => n.kind === "element").map((n) => n.depth)) + 1;

  const count = { none: 0, elements: stats.elements, all: stats.elements + stats.texts };
  const depth = { none: 0, elements: elementLevels, all: stats.levels };

  return [
    { label: "Tokens", value: scene.reveal.tokens ? String(tokenize(loaded, unclosed).length) : "—" },
    { label: "Nodes", value: String(count[scene.reveal.nodes]) },
    { label: "Depth", value: String(depth[scene.reveal.depth]) },
  ];
}
