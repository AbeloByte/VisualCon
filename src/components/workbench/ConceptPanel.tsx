"use client";

import type { DeepNote, Figure } from "@/content/types";
import { useBench } from "@/store/BenchProvider";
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
      {figure.deeper && <GoDeeper notes={figure.deeper} stepIds={figure.steps.map((s) => s.id)} />}
    </section>
  );
}

// The fine print, after everything else: one fold-out per topic, closed until asked for. The topic that
// expands on the step you're on is marked, so you can find it from the machine.
function GoDeeper({ notes, stepIds }: { notes: DeepNote[]; stepIds: string[] }) {
  const current = stepIds[useBench((s) => s.buildStep)];
  return (
    <div id="go-deeper" className="scroll-mt-4">
      <Label className="mb-1">Go deeper · the fine print</Label>
      <p className="mb-3 text-xs leading-relaxed text-ink-muted">Optional. Open whatever interests you. Real terms throughout.</p>
      <div className="flex flex-col gap-2">
        {notes.map((note) => (
          <details key={note.id} id={`deeper-${note.id}`} className="group scroll-mt-4 rounded-md border-[1.5px] border-ink bg-paper">
            <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2 text-sm font-medium [&::-webkit-details-marker]:hidden">
              <span aria-hidden className="font-mono text-xs transition-transform duration-150 group-open:rotate-90">
                ▸
              </span>
              {note.title}
              {note.step === current && (
                <span className="ml-auto shrink-0 rounded-full border border-cobalt-bright px-1.5 font-mono text-[9px] uppercase tracking-wide text-cobalt-bright">
                  this step
                </span>
              )}
            </summary>
            <div className="flex flex-col gap-2 border-t-[1.5px] border-ink/20 px-3 py-3 text-sm leading-relaxed">
              {note.code && <pre className="overflow-x-auto rounded bg-tray p-2 font-mono text-[11px] leading-snug">{note.code}</pre>}
              {note.body.map((text, i) => (
                <p key={i}>{withBoldTerms(text)}</p>
              ))}
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
