import type { DeepNote } from "@/content/types";

// Fig. 01's fine print: what each stage of the build really does. Optional reading, real terms only.
// The steps above stay one plain idea each; this is for the reader who asks "but how?".
export const browserDeeper: DeepNote[] = [
  {
    id: "stream",
    step: "fetch",
    title: "The page arrives in pieces",
    body: [
      "The HTML doesn't land all at once. It comes in chunks, and the browser starts reading the first chunk while the rest is still on the road. That's why a slow page often shows its top before its bottom.",
      "While the main parser works through the text, a second, lighter reader runs ahead of it: the **preload scanner**. It only looks for things to fetch (stylesheets, scripts, images) and starts those downloads early, so they're on their way before the parser reaches them.",
      "How the HTML got here at all (DNS, the connection, the request) is Fig. 00.",
    ],
  },
  {
    id: "parser",
    step: "parse",
    title: "How the parser builds the tree",
    code: "bytes  →  characters  →  tokens  →  nodes  →  DOM\n\n<h1>Hi</h1>   becomes   start tag h1 · text “Hi” · end tag h1",
    body: [
      "Bytes are decoded into characters, characters are grouped into **tokens** (a start tag, some text, an end tag), and each token adds or closes a **node** in the tree.",
      "The parser is forgiving. Forget to close a p, or leave out body altogether, and it fills the gap by fixed rules instead of failing. Every browser follows the same rules, so broken HTML breaks the same way everywhere.",
      "A plain **script** tag stops the parser: the browser must download and run the script before reading on, because the script might change the page. That's why scripts are put at the end of the body, or marked **defer** (run after parsing) or **async** (run whenever ready).",
    ],
  },
  {
    id: "cascade",
    step: "css",
    title: "How a rule wins: the cascade",
    code: "p       { color: gray; }        /* a tag: weakest */\n.note   { color: teal; }        /* a class beats a tag */\n#intro  { color: royalblue; }   /* an id beats a class */",
    body: [
      "Many rules can aim at one element. The **cascade** picks the winner. Styles come from three places: the browser's own defaults, your stylesheets, and inline style attributes. Inline beats stylesheets, stylesheets beat defaults.",
      "Between stylesheet rules, the more specific selector wins: this is **specificity**. An id beats a class, a class beats a tag. On a tie, the rule written later wins.",
      "Some properties are **inherited**: set color or font on body and everything inside gets it. Others, like margin and border, are not.",
      "CSS **blocks rendering**. The browser won't paint until it has the stylesheets, because painting first and restyling a moment later would flash an unstyled page.",
    ],
  },
  {
    id: "render-tree",
    step: "layout",
    title: "The render tree, and what layout works out",
    body: [
      "The **render tree** holds only what will be drawn. The head is left out. So is anything with display: none. An element with visibility: hidden stays in: it's invisible, but it still takes up its space.",
      "**Layout** then gives every box a position and a size in pixels. Block boxes (h1, p, div) stack down the page, each as wide as its parent. Inline content (text, links) flows along lines and wraps.",
      "Everything is measured against the window: the **viewport**. Percentages, em and rem are turned into pixels here. So resizing the window, or turning a phone, means running layout again.",
    ],
  },
  {
    id: "paint",
    step: "paint",
    title: "Paint, layers and the compositor",
    body: [
      "**Paint** turns the boxes into drawing instructions, back to front: backgrounds, then borders, then text. Nothing reaches the screen yet.",
      "The page is split into **layers**, a bit like sheets of clear film. Most of the page shares one; things that move on their own, like a fixed header or an animated element, get their own.",
      "The **compositor** stacks the layers into the final frame, using the graphics chip. Moving a layer or fading it needs only this last step, with no layout and no paint. That's why animating **transform** and **opacity** stays smooth.",
      "A screen redraws 60 times a second, so all of this has about **16.6 ms** per frame. Miss it and the frame is skipped: the page stutters.",
    ],
  },
  {
    id: "rerender",
    step: "js",
    title: "What a change costs",
    code: "el.style.width = \"300px\"         →  layout  + paint + composite\nel.style.color = \"royalblue\"     →           paint + composite\nel.style.transform = \"scale(2)\"  →                   composite",
    body: [
      "Not every change reruns the whole line. Change a size, a font or the tree itself, and the browser must run **layout** again (a reflow), then paint. Change only a colour, and it skips straight to **paint**. Change transform or opacity, and only the **compositor** runs.",
      "The browser is lazy on purpose. It collects your changes and does the work once, just before the next frame.",
      "You can break that by accident. Read a measurement, such as offsetWidth, right after changing a style, and the browser has to run layout on the spot to give a true answer. Do that in a loop and the page crawls: **layout thrashing**.",
    ],
  },
  {
    id: "critical-path",
    title: "The whole line has a name",
    code: "HTML → DOM ┐\n            ├→ render tree → layout → paint → composite\nCSS → CSSOM ┘",
    body: [
      "This sequence is the **critical rendering path**: everything that must happen before the first pixel appears.",
      "The first paint waits for the HTML, for every stylesheet in the head, and for any script that blocks the parser. Those are the things to keep small.",
      "The usual cures: send less CSS, defer scripts, and let images load after the first paint.",
    ],
  },
];
