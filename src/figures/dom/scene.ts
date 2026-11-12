import type { Reading } from "@/content/types";
import { buildPage, itemId, layoutTree, QUERY, querySelectorAll, tokenize, treeStats, unclosedIds, type ShoppingList } from "./tree";

// What the stage shows, and which numbers the readout reveals, once a step has run.
export type DomScene = {
  sheet: "none" | "plain" | "tokens"; // the raw markup lying on the bench
  elements: "none" | "row" | "tree"; // row = made but not yet linked into the tree
  texts: boolean;
  attributes: boolean; // id and class tags shown on their elements
  query: boolean; // document.querySelectorAll(QUERY) has run and its matches are lit
  appended: boolean; // JavaScript has run ul.appendChild(li)
  forgetFirstEnd?: boolean; // the first </li> is missing from the markup
  reveal: { tokens: boolean; nodes: "none" | "elements" | "all"; depth: "none" | "elements" | "all" };
};

// The page a scene is drawn from, built from the reader's list.
export function sceneTree(scene: DomScene, list: ShoppingList) {
  const unclosed = new Set(unclosedIds(list.items));
  if (scene.forgetFirstEnd && list.items.length > 0) unclosed.add(itemId(0));
  const tree = buildPage(list, { append: scene.appended }); // what's in memory now
  return {
    loaded: buildPage(list), // what the HTML file says
    tree,
    unclosed: [...unclosed], // elements whose </li> the parser had to add
    matched: scene.query ? querySelectorAll(tree, QUERY) : [], // ids the query found
  };
}

// The status line, which reports the query's result once it has run.
export function sceneStatus(scene: DomScene, list: ShoppingList, status: string) {
  if (!scene.query) return status;
  const found = sceneTree(scene, list).matched.length;
  return `${found} MATCH${found === 1 ? "" : "ES"}`;
}

// Readout numbers for a scene. Tokens count the markup as written, so appendChild doesn't change them.
export function sceneReadout(scene: DomScene, list: ShoppingList): Reading[] {
  const { loaded, tree, unclosed } = sceneTree(scene, list);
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
