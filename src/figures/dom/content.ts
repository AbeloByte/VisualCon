import type { BuildStep, Figure, Lensed } from "@/content/types";
import { sceneReadout, type DomScene } from "./scene";
import { DEFAULT_LIST } from "./tree";

export type DomStep = BuildStep & { scene: DomScene };

function step(id: string, label: string, status: string, tone: BuildStep["tone"], scene: DomScene, caption: Lensed): DomStep {
  // The stored readout is for the default list; the live readout recomputes it from the reader's list.
  return { id, label, status, tone, scene, caption, readout: sceneReadout(scene, DEFAULT_LIST) };
}

const hidden = { sheet: "none", elements: "none", texts: false, attributes: false, query: false, appended: false } as const;
const fullTree = { sheet: "none", elements: "tree", texts: true, query: false } as const;
const everything = { tokens: true, nodes: "all", depth: "all" } as const;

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
    step("load", "Load markup", "RECEIVED", "transit",
      { ...hidden, sheet: "plain", reveal: { tokens: false, nodes: "none", depth: "none" } },
      {
        code: "Markup received: one long string of characters. To the browser it's still just text.",
        vibe: "The guest list arrives: a page of names and brackets. Nobody's related to anybody yet.",
      }),
    step("tokenize", "Tokenize", "TOKENIZING", "work",
      { ...hidden, sheet: "tokens", reveal: { tokens: true, nodes: "none", depth: "none" } },
      {
        code: "Tokenized: the string is chopped into pieces: opening tags, closing tags and runs of text.",
        vibe: "Each name on the list is circled: who's arriving, who's leaving, and what they'll say.",
      }),
    step("nodes", "Make nodes", "NODES MADE", "work",
      { ...hidden, elements: "row", reveal: { tokens: true, nodes: "elements", depth: "none" } },
      {
        code: "Every opening tag becomes an element node, but nobody knows their parent yet.",
        vibe: "Everyone's in the room, standing in a line. Nobody knows who their parents are yet.",
      }),
    step("link", "Link parents", "LINKED", "work",
      { ...hidden, elements: "tree", reveal: { tokens: true, nodes: "elements", depth: "elements" } },
      {
        code: "A tag opened inside another becomes its child. The nesting turns into floors: that's the tree.",
        vibe: "Each person finds their parent: whoever they were standing inside on the list. Generations form.",
      }),
    step("text", "Add text nodes", "TREE BUILT", "ok",
      { ...fullTree, attributes: false, appended: false, reveal: everything },
      {
        code: "Words between tags become text nodes, children of their element. The tree is complete.",
        vibe: "Everyone gets their line to say. Words always belong to the person who said them.",
      }),
    step("attrs", "Read attributes", "ATTRIBUTES", "ok",
      { ...fullTree, attributes: true, appended: false, reveal: everything },
      {
        code: "Attributes rode inside the start tags. Now they're stored on their element: id=\"list\" is unique, class=\"done\" can be shared.",
        vibe: "Name tags go on. An id is a passport number, one per person. A class is a team shirt: anyone can wear it.",
      }),
    step("query", "querySelectorAll()", "MATCHED", "ok",
      { ...fullTree, attributes: true, query: true, appended: false, reveal: everything },
      {
        code: "JavaScript asked for every \".done\" element. The browser walked the whole tree and lit each match.",
        vibe: "Someone shouts: everyone in a done shirt, step forward! The browser checks the whole family and points them out.",
      }),
    step("append", "appendChild()", "MUTATED", "ok",
      { ...fullTree, attributes: true, appended: true, reveal: everything },
      {
        code: "JavaScript ran ul.appendChild(li). A new node joins the tree; the HTML file never changed.",
        vibe: "A new baby joins the family. Nobody rewrote the guest list; the family itself grew.",
      }),
    step("forget", "Forget a tag", "REPAIRED", "ok",
      { ...fullTree, attributes: true, appended: true, forgetFirstEnd: true, reveal: everything },
      {
        code: "The first </li> is missing. The parser closed it anyway when the next <li> opened. Same tree, no error.",
        vibe: "Someone forgot to say goodbye. The host saw them out anyway when the next guest came in.",
      }),
  ],
  concept: {
    code: "The browser reads HTML as nested boxes: a tag inside a tag is a **child** of it. It turns that nesting into the **DOM**, a tree where every tag is an **element node** and every run of words is a **text node**. Attributes like **id** and **class** are stored on their element, and they're how JavaScript finds nodes: it never sees your HTML text, only this tree.",
    vibe: "Picture a family tree. **html** is the grandparent, **body** the parent, **h1** and **ul** are siblings, and each **li** is a child of the list. The words are what each one says, and attributes are their name tags. The browser draws this family tree before it draws anything else.",
  },
  tryIt: {
    title: "Edit the list",
    code: `<ul id="list">
  <li>Milk</li>
  <li class="done">Bread</li>
</ul>`,
  },
  deepView: {
    steps: ["nodes", "link", "text", "forget"],
    hint: "Watch the parser build the tree one token at a time, with its stack",
    elsewhere: "Deep view shows the parser at work. Try it on Make nodes, Link parents, Add text nodes or Forget a tag.",
  },
};
