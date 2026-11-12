import type { Figure } from "@/content/types";
import { layoutTree, shoppingList, treeStats } from "./tree";

const stats = treeStats(layoutTree(shoppingList));

// Fig. 02, step 1 of 3: the finished tree only. The parse steps, inspect cards and sandbox come next.
export const domTree: Figure = {
  id: "dom",
  number: "02",
  title: "The DOM Tree",
  subtitle: "markup becomes a tree",
  hook: {
    code: "nested tags in, a family tree of nodes out",
    vibe: "a guest list in, a family tree out",
  },
  openOnStep: "tree",
  steps: [
    {
      id: "tree",
      label: "Full tree",
      status: "TREE BUILT",
      tone: "ok",
      readout: [
        { label: "Elements", value: String(stats.elements) },
        { label: "Text nodes", value: String(stats.texts) },
        { label: "Depth", value: String(stats.levels) },
      ],
      caption: {
        code: "Six elements, three text nodes, five levels deep. Explode it to see each generation.",
        vibe: "Three generations of tags and the words they say. Explode it to see each generation.",
      },
    },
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
