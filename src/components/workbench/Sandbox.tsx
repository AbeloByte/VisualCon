"use client";

import { useState } from "react";
import { PAINT_STEP, useBench, type PageSource } from "@/store/bench";

type Parsed = { ok: true; page: PageSource } | { ok: false; error: string };

// Reads the three values the bench understands out of the reader's markup. Deliberately tiny:
// one <h1>, one <p> with an inline colour. Anything else gets a plain-language error.
function parse(code: string): Parsed {
  const src = code.replace(/<!--[\s\S]*?-->/g, "");
  const h1 = src.match(/<h1>([^<]*)<\/h1>/);
  if (!h1) return { ok: false, error: "Can't find a complete <h1>…</h1>." };
  const p = src.match(/<p\s+style="\s*color:\s*([^";]+?)\s*;?\s*">([^<]*)<\/p>/);
  if (!p) return { ok: false, error: 'Can\'t find a complete <p style="color: …">…</p>.' };
  const color = p[1].trim();
  if (!CSS.supports("color", color)) return { ok: false, error: `"${color}" isn't a colour CSS knows.` };
  return {
    ok: true,
    page: { heading: h1[1].trim(), text: p[2].replace(/\s+/g, " ").trim(), color },
  };
}

// What re-ran, told in the current lens.
const reran = {
  code: {
    text: "Text changed: DOM rebuilt → layout → paint re-ran.",
    color: "Colour changed: CSSOM updated → paint re-ran. The DOM didn't change.",
  },
  vibe: {
    text: "Words changed: the frame was rebuilt, re-measured and repainted.",
    color: "Paint changed: only the finishes and the paint job were redone.",
  },
};

// Try It Yourself: edit the page's markup and watch the bench rebuild the parts that changed.
export function Sandbox({ initialCode }: { initialCode: string }) {
  const [code, setCode] = useState(initialCode);
  const [result, setResult] = useState<{ error?: string; changed?: "text" | "color" }>({});
  const page = useBench((s) => s.page);
  const setPage = useBench((s) => s.setPage);
  const lens = useBench((s) => s.lens);
  const painted = useBench((s) => s.buildStep >= PAINT_STEP);

  const onChange = (next: string) => {
    setCode(next);
    const parsed = parse(next);
    if (!parsed.ok) {
      // Keep the last good page on the bench; just flag the problem.
      setResult({ error: parsed.error });
      return;
    }
    const colorOnly = parsed.page.color !== page.color && parsed.page.heading === page.heading && parsed.page.text === page.text;
    const anyChange =
      parsed.page.color !== page.color || parsed.page.heading !== page.heading || parsed.page.text !== page.text;
    setPage(parsed.page);
    setResult(anyChange ? { changed: colorOnly ? "color" : "text" } : { changed: result.changed });
  };

  const reset = () => onChange(initialCode);

  return (
    <div>
      <textarea
        value={code}
        onChange={(e) => onChange(e.target.value)}
        rows={3}
        wrap="off"
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        aria-label="Page markup. Edit the heading, paragraph or colour."
        aria-invalid={!!result.error}
        className={`block w-full resize-none overflow-x-auto rounded-md border-[1.5px] bg-paper p-3 font-mono text-xs leading-relaxed outline-none transition-colors ${
          result.error ? "border-signal" : "border-ink focus:border-cobalt-bright"
        }`}
      />

      <div className="mt-2 flex items-start justify-between gap-3 font-mono text-[11px]">
        <p aria-live="polite">
          {result.error ? (
            <span className="text-signal">✕ {result.error} The bench keeps the last version that worked.</span>
          ) : result.changed ? (
            <span className="text-terminal">✓ {reran[lens][result.changed]}</span>
          ) : (
            <span className="text-ink-muted">Change the heading, the text or the colour. The bench updates as you type.</span>
          )}
          {!painted && !result.error && (
            <span className="mt-1 block text-ink-muted">Run the build up to Paint to see it on the page.</span>
          )}
        </p>
        <button
          type="button"
          onClick={reset}
          disabled={code === initialCode}
          className="shrink-0 rounded-full border-[1.5px] border-ink px-2 py-0.5 transition-colors enabled:hover:bg-ink enabled:hover:text-paper disabled:opacity-30"
        >
          Reset
        </button>
      </div>
    </div>
  );
}
