"use client";

import type { Figure } from "@/content/types";
import { useLens } from "@/store/settings";
import { Label } from "./Label";

// Renders **key terms** in bold without pulling in a markdown parser.
export function withBoldTerms(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : part,
  );
}

// The figure's mental model beside its sandbox. The sandbox is passed in, since each figure has its own.
export function ConceptPanel({ figure, sandbox }: { figure: Figure; sandbox: React.ReactNode }) {
  const lens = useLens();
  return (
    <section className="grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div>
        <Label className="mb-2">Meet the concept</Label>
        <p className="text-sm leading-relaxed">{withBoldTerms(figure.concept[lens])}</p>
      </div>
      <div>
        <Label className="mb-2">Try it yourself · {figure.tryIt.title}</Label>
        {sandbox}
      </div>
    </section>
  );
}
