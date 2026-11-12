import type { StageLayer } from "@/components/stage/types";
import { CssomArt, DomArt, LayoutArt, NetworkArt, PixelsArt } from "./art";

// Fig. 01's model, bottom (what arrived) to top (what you see).
export const browserLayers: StageLayer[] = [
  {
    id: "network",
    Art: NetworkArt,
    label: { code: "HTML bytes", vibe: "Blueprints" },
    title: { code: "What arrived over the wire", vibe: "The plans arrive" },
    about: {
      code: "The server answers the URL with plain text: tags, attributes and content. Nothing is visible yet. This is the blueprint, still in transit.",
      vibe: "Before anything is built, the plans show up: a stack of instructions describing every room. You can't live in a blueprint.",
    },
    fact: "1 request · 200 OK",
  },
  {
    id: "dom",
    Art: DomArt,
    label: { code: "DOM", vibe: "Frame" },
    title: { code: "The page as a tree", vibe: "The frame goes up" },
    about: {
      code: "The parser reads the bytes top to bottom and builds one node per tag. JavaScript reads and edits this tree; change a node and the page follows.",
      vibe: "Builders read the plans and raise the frame: one beam per room, each fixed to the one above it. Move a beam and the house changes shape.",
    },
    fact: "5 nodes",
  },
  {
    id: "cssom",
    Art: CssomArt,
    label: { code: "CSSOM", vibe: "Finishes" },
    title: { code: "Every style rule, parsed", vibe: "Paint and fittings picked" },
    about: {
      code: "CSS gets its own tree. The browser matches each rule to DOM nodes to decide every element's colour, size and font.",
      vibe: "A separate list says how everything should look: wall colours, sign sizes, which room gets the big windows. Each item is matched to a beam.",
    },
    fact: "3 rules matched",
  },
  {
    id: "layout",
    Art: LayoutArt,
    label: { code: "Render tree", vibe: "Floor plan" },
    title: { code: "Boxes, measured", vibe: "Everything measured" },
    about: {
      code: "DOM and CSSOM merge into the render tree, minus anything hidden. Layout then measures each box: where it sits and how big it is.",
      vibe: "Frame plus finishes, minus anything walled off. Now every room gets its exact size and spot on the plot.",
    },
    fact: "4 boxes laid out",
  },
  {
    id: "pixels",
    Art: PixelsArt,
    label: { code: "Pixels", vibe: "The view" },
    title: { code: "The painted frame", vibe: "Doors open" },
    about: {
      code: "Paint fills each box with colour and text, and the compositor stacks it all into one frame on screen. At 60 fps the browser gets 16.6 ms per frame.",
      vibe: "Painters fill in every surface and the house is shown in one go. This is all visitors ever see; nobody sees the frame.",
    },
    fact: "1 frame · 16.6 ms",
  },
];
