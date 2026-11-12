"use client";

import type { Lens } from "@/content/types";
import { Segmented } from "@/components/ui/Segmented";
import { useSettings } from "@/store/settings";
import { Label } from "./Label";

const options: { value: Lens; label: string }[] = [
  { value: "vibe", label: "vibe" },
  { value: "code", label: "code" },
];

const hints: Record<Lens, string> = {
  vibe: "Explain it with a metaphor",
  code: "Use the real technical terms",
};

// Vibe = metaphors, Code = real terms. Swaps every label, caption and explanation on the bench.
export function LensSwitch() {
  const lens = useSettings((s) => s.lens);
  const setLens = useSettings((s) => s.setLens);

  return (
    <div>
      <Label className="mb-2">Lens</Label>
      <div className="flex flex-wrap items-center gap-3">
        <Segmented label="Lens" options={options} value={lens} onChange={setLens} />
        <p className="font-mono text-[11px] text-ink-muted">{hints[lens]}</p>
      </div>
    </div>
  );
}
