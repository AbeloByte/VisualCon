import { MAX_ITEMS, type Attrs, type ListItem, type ShoppingList } from "./tree";

export type ListParse = { ok: true; list: ShoppingList } | { ok: false; error: string };

const MAX_TEXT = 16; // longest item that still fits its tag on the bench
const MAX_ATTR = 12; // longest attribute value that still fits its flag
const ALLOWED_ATTRS = ["id", "class"];

type AttrParse = { ok: true; attrs: Attrs } | { ok: false; error: string };

// Reads the inside of a start tag after its name, e.g. ` id="list"` or ` class="done"`.
export function parseAttrs(source: string): AttrParse {
  const attrs: Attrs = {};
  const rest = source.replace(/\s+([a-zA-Z-]+)="([^"]*)"/g, (_, name: string, value: string) => {
    attrs[name.toLowerCase()] = value.trim();
    return "";
  });
  if (rest.trim()) return { ok: false, error: 'Write attributes as name="value", e.g. class="done".' };

  const unknown = Object.keys(attrs).find((name) => !ALLOWED_ATTRS.includes(name));
  if (unknown) return { ok: false, error: `The bench reads id and class. Remove ${unknown}="…" to continue.` };
  if (attrs.id !== undefined && /\s/.test(attrs.id)) return { ok: false, error: "An id is one word: no spaces." };
  if (Object.values(attrs).some((v) => v.length > MAX_ATTR)) {
    return { ok: false, error: `Keep attribute values under ${MAX_ATTR} characters so they fit on the bench.` };
  }
  return { ok: true, attrs };
}

const withAttrs = (attrs: Attrs) => (Object.keys(attrs).length ? { attrs } : {});

// Reads the reader's <ul> into a list. A missing </li> isn't an error, just as in a browser:
// the item is marked unclosed and the parser closes it when the next <li> (or </ul>) arrives.
export function parseList(code: string): ListParse {
  const src = code.replace(/<!--[\s\S]*?-->/g, "");
  const ul = src.match(/<ul(\s[^>]*)?>([\s\S]*?)<\/ul>/);
  if (!ul) return { ok: false, error: "Keep the list inside a complete <ul>…</ul>." };

  const listAttrs = parseAttrs(ul[1] ?? "");
  if (!listAttrs.ok) return listAttrs;

  // split() with a capture group interleaves each <li>'s attributes with the text after it.
  const [beforeFirst, ...parts] = ul[2].split(/<li(\s[^>]*)?>/);
  if (beforeFirst.trim()) return { ok: false, error: "Put each item inside an <li>." };
  if (parts.length / 2 > MAX_ITEMS) return { ok: false, error: `The bench fits ${MAX_ITEMS} items. Remove one to add another.` };

  const items: ListItem[] = [];
  for (let i = 0; i < parts.length; i += 2) {
    const attrs = parseAttrs(parts[i] ?? "");
    if (!attrs.ok) return attrs;

    const segment = parts[i + 1];
    const closed = segment.match(/^([^<]*)<\/li>\s*$/);
    const match = closed ?? segment.match(/^([^<]*)$/);
    if (!match) return { ok: false, error: "Only plain text inside <li>, and nothing between items." };

    const text = match[1].replace(/\s+/g, " ").trim();
    if (text.length > MAX_TEXT) return { ok: false, error: `Keep each item under ${MAX_TEXT} characters so it fits on the bench.` };
    items.push({ text, closed: !!closed, ...withAttrs(attrs.attrs) });
  }
  return { ok: true, list: { attrs: listAttrs.attrs, items } };
}
