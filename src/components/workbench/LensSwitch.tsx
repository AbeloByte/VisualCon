"use client";

import type { Lens } from "@/content/types";
import { useSettings } from "@/store/settings";
import { Label } from "./Label";

const options: { id: Lens; hint: string }[] = [
  { id: "vibe", hint: "Explain it with a metaphor" },
  { id: "code", hint: "Use the real technical terms" },
];

// Vibe = metaphors, Code = real terms. Swaps every label, caption and explanation on the bench.
export function LensSwitch() {
  const lens = useSettings((s) => s.lens);
  const setLens = useSettings((s) => s.setLens);

  return (
    <div>
      <Label className="mb-2">Lens</Label>
      <div className="flex flex-wrap items-center gap-3">
        <div role="radiogroup" aria-label="Lens" className="inline-flex rounded-full border-[1.5px] border-ink p-0.5">
          {options.map((opt) => (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={opt.id === lens}
              onClick={() => setLens(opt.id)}
              className={`rounded-full px-3 py-0.5 font-mono text-xs uppercase transition-colors ${
                opt.id === lens ? "bg-ink text-paper" : "text-ink hover:bg-ink/10"
              }`}
            >
              {opt.id}
            </button>
          ))}
        </div>
        <p className="font-mono text-[11px] text-ink-muted">{options.find((o) => o.id === lens)!.hint}</p>
      </div>
    </div>
  );
}
