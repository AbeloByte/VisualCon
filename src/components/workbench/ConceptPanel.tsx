"use client";

import type { Figure } from "@/content/figures";
import { useBench } from "@/store/bench";
import { Label } from "./Label";
import { Sandbox } from "./Sandbox";

// Renders **key terms** in bold without pulling in a markdown parser.
function withBoldTerms(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : part,
  );
}

export function ConceptPanel({ figure }: { figure: Figure }) {
  const lens = useBench((s) => s.lens);
  return (
    <section className="grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div>
        <Label className="mb-2">Meet the concept</Label>
        <p className="text-sm leading-relaxed">{withBoldTerms(figure.concept[lens])}</p>
      </div>
      <div>
        <Label className="mb-2">Try it yourself · {figure.tryIt.title}</Label>
        <Sandbox initialCode={figure.tryIt.code} />
      </div>
    </section>
  );
}
