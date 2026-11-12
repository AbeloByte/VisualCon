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

// After the lesson: the idea in a few sentences, then the reader's turn with the sandbox. The sandbox is passed in, since each figure has its own.
export function ConceptPanel({ figure, sandbox }: { figure: Figure; sandbox: React.ReactNode }) {
  const lens = useLens();
  return (
    <section className="flex flex-col gap-8">
      <div>
        <Label className="mb-2">The idea in brief</Label>
        <p className="text-sm leading-relaxed">{withBoldTerms(figure.concept[lens])}</p>
      </div>
      <div id="try-it" className="scroll-mt-4">
        <Label className="mb-2">Your turn · {figure.tryIt.title}</Label>
        {sandbox}
      </div>
    </section>
  );
}
