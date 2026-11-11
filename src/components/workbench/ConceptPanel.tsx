import type { Figure } from "@/content/figures";
import { Label } from "./Label";

// Renders **key terms** in bold without pulling in a markdown parser.
function withBoldTerms(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : part,
  );
}

export function ConceptPanel({ figure }: { figure: Figure }) {
  return (
    <section className="grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div>
        <Label className="mb-2">Meet the concept</Label>
        <p className="text-sm leading-relaxed">{withBoldTerms(figure.concept)}</p>
      </div>
      <div>
        <Label className="mb-2">Try it yourself · {figure.tryIt.title}</Label>
        <pre className="overflow-x-auto rounded-md border-[1.5px] border-ink bg-paper p-3 font-mono text-xs leading-relaxed">
          <code>{figure.tryIt.code}</code>
        </pre>
      </div>
    </section>
  );
}
