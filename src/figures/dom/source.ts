import { MAX_ITEMS, type ListItem } from "./tree";

export type ListParse = { ok: true; items: ListItem[] } | { ok: false; error: string };

const MAX_TEXT = 16; // longest item that still fits its tag on the bench

// Reads the reader's <ul> into list items. A missing </li> isn't an error, just as in a browser:
// the item is marked unclosed and the parser closes it when the next <li> (or </ul>) arrives.
export function parseList(code: string): ListParse {
  const src = code.replace(/<!--[\s\S]*?-->/g, "");
  const ul = src.match(/<ul>([\s\S]*?)<\/ul>/);
  if (!ul) return { ok: false, error: "Keep the list inside a complete <ul>…</ul>." };

  const [beforeFirst, ...segments] = ul[1].split(/<li>/);
  if (beforeFirst.trim()) return { ok: false, error: "Put each item inside an <li>." };
  if (segments.length > MAX_ITEMS) return { ok: false, error: `The bench fits ${MAX_ITEMS} items. Remove one to add another.` };

  const items: ListItem[] = [];
  for (const segment of segments) {
    const closed = segment.match(/^([^<]*)<\/li>\s*$/);
    const open = segment.match(/^([^<]*)$/);
    const match = closed ?? open;
    if (!match) return { ok: false, error: "Only plain text inside <li>, and nothing between items." };

    const text = match[1].replace(/\s+/g, " ").trim();
    if (text.length > MAX_TEXT) return { ok: false, error: `Keep each item under ${MAX_TEXT} characters so it fits on the bench.` };
    items.push({ text, closed: !!closed });
  }
  return { ok: true, items };
}
