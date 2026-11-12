import type { BuildStep, Figure, Lensed } from "@/content/types";
import { layoutTree, shoppingList, shoppingListWithEggs, tokenize, treeStats, type DomNode } from "./tree";

// What the stage shows once a step has run.
export type DomScene = {
  sheet: "none" | "plain" | "tokens"; // the raw markup lying on the bench
  elements: "none" | "row" | "tree"; // row = made but not yet linked into the tree
  texts: boolean;
  tree: DomNode; // which version of the page (before or after appendChild)
  repaired?: string; // id of an element whose missing end tag the parser added
};

export type DomStep = BuildStep & { scene: DomScene };

const base = treeStats(layoutTree(shoppingList));
const eggs = treeStats(layoutTree(shoppingListWithEggs));
const TOKENS = tokenize(shoppingList).length;

function step(
  id: string,
  label: string,
  status: string,
  tone: BuildStep["tone"],
  numbers: { tokens: number | null; nodes: number; depth: number },
  scene: DomScene,
  caption: Lensed,
): DomStep {
  return {
    id,
    label,
    status,
    tone,
    scene,
    caption,
    readout: [
      { label: "Tokens", value: numbers.tokens === null ? "—" : String(numbers.tokens) },
      { label: "Nodes", value: String(numbers.nodes) },
      { label: "Depth", value: String(numbers.depth) },
    ],
  };
}

export const domTree: Figure<DomStep> = {
  id: "dom",
  number: "02",
  title: "The DOM Tree",
  subtitle: "markup becomes a tree",
  hook: {
    code: "nested tags in, a family tree of nodes out",
    vibe: "a guest list in, a family tree out",
  },
  openOnStep: "text",
  steps: [
    step("load", "Load markup", "RECEIVED", "transit", { tokens: null, nodes: 0, depth: 0 },
      { sheet: "plain", elements: "none", texts: false, tree: shoppingList },
      {
        code: "Markup received: one long string of characters. To the browser it's still just text.",
        vibe: "The guest list arrives: a page of names and brackets. Nobody's related to anybody yet.",
      }),
    step("tokenize", "Tokenize", "TOKENIZING", "work", { tokens: TOKENS, nodes: 0, depth: 0 },
      { sheet: "tokens", elements: "none", texts: false, tree: shoppingList },
      {
        code: `Tokenized: the string is chopped into ${TOKENS} pieces: opening tags, closing tags and runs of text.`,
        vibe: "Each name on the list is circled: who's arriving, who's leaving, and what they'll say.",
      }),
    step("nodes", "Make nodes", "NODES MADE", "work", { tokens: TOKENS, nodes: base.elements, depth: 0 },
      { sheet: "none", elements: "row", texts: false, tree: shoppingList },
      {
        code: `Every opening tag becomes an element node. ${base.elements} nodes, but nobody knows their parent yet.`,
        vibe: "Everyone's in the room, standing in a line. Nobody knows who their parents are yet.",
      }),
    step("link", "Link parents", "LINKED", "work", { tokens: TOKENS, nodes: base.elements, depth: base.levels - 1 },
      { sheet: "none", elements: "tree", texts: false, tree: shoppingList },
      {
        code: "A tag opened inside another becomes its child. The nesting turns into floors: that's the tree.",
        vibe: "Each person finds their parent: whoever they were standing inside on the list. Generations form.",
      }),
    step("text", "Add text nodes", "TREE BUILT", "ok", { tokens: TOKENS, nodes: base.elements + base.texts, depth: base.levels },
      { sheet: "none", elements: "tree", texts: true, tree: shoppingList },
      {
        code: `Words between tags become text nodes, children of their element. ${base.elements + base.texts} nodes, ${base.levels} levels deep.`,
        vibe: "Everyone gets their line to say. Words always belong to the person who said them.",
      }),
    step("append", "appendChild()", "MUTATED", "ok", { tokens: TOKENS, nodes: eggs.elements + eggs.texts, depth: eggs.levels },
      { sheet: "none", elements: "tree", texts: true, tree: shoppingListWithEggs },
      {
        code: "JavaScript ran ul.appendChild(li). A new node joins the tree; the HTML file never changed.",
        vibe: "A new baby joins the family. Nobody rewrote the guest list; the family itself grew.",
      }),
    step("forget", "Forget a tag", "REPAIRED", "ok", { tokens: TOKENS - 1, nodes: eggs.elements + eggs.texts, depth: eggs.levels },
      { sheet: "none", elements: "tree", texts: true, tree: shoppingListWithEggs, repaired: "li-1" },
      {
        code: "The first </li> is missing. The parser closed it anyway when the next <li> opened. Same tree, no error.",
        vibe: "Someone forgot to say goodbye. The host saw them out anyway when the next guest came in.",
      }),
  ],
  concept: {
    code: "The browser reads HTML as nested boxes: a tag inside a tag is a **child** of it. It turns that nesting into the **DOM**, a tree where every tag is an **element node** and every run of words is a **text node**. JavaScript never sees your HTML text; it only ever sees this tree.",
    vibe: "Picture a family tree. **html** is the grandparent, **body** the parent, **h1** and **ul** are siblings, and each **li** is a child of the list. The words are what each one says. The browser draws this family tree before it draws anything else.",
  },
  tryIt: {
    title: "The markup",
    code: `<body>
  <h1>Shopping</h1>
  <ul><li>Milk</li><li>Bread</li></ul>
</body>`,
  },
};
