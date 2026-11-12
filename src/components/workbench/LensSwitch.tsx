"use client";

import type { Lens } from "@/content/types";
import { Segmented } from "@/components/ui/Segmented";
import { Tooltip } from "@/components/ui/Tooltip";
import { useSettings } from "@/store/settings";

const options: { value: Lens; label: string }[] = [
  { value: "vibe", label: "vibe" },
  { value: "code", label: "code" },
];

// Vibe = metaphors, Code = real terms. Swaps every label, caption and explanation on the bench.
// One tooltip for the whole switch: a tooltip per option would overwrite the option's on/off state.
export function LensSwitch() {
  const lens = useSettings((s) => s.lens);
  const setLens = useSettings((s) => s.setLens);
  return (
    <Tooltip content="vibe explains it with a metaphor · code uses the real technical terms">
      <span className="inline-flex">
        <Segmented label="Lens" options={options} value={lens} onChange={setLens} size="sm" />
      </span>
    </Tooltip>
  );
}
