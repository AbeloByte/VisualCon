"use client";

import type { BenchAction } from "@/content/figures";
import { useBench } from "@/store/bench";

// Ordered steps that build the figure. Only "Exploded view" is live so far; the rest wire up in Step 4.
export function ActionRail({ actions }: { actions: BenchAction[] }) {
  const exploded = useBench((s) => s.exploded);
  const toggleExploded = useBench((s) => s.toggleExploded);

  return (
    <ol className="flex flex-wrap gap-2 lg:flex-col lg:items-start">
      {actions.map((action) => {
        const isExplode = action.id === "explode";
        const on = isExplode && exploded;
        return (
          <li key={action.id}>
            <button
              type="button"
              aria-pressed={isExplode ? exploded : undefined}
              onClick={isExplode ? toggleExploded : undefined}
              className={`rounded-full border-[1.5px] border-ink px-3 py-1 font-mono text-xs transition-colors ${
                on ? "bg-ink text-paper" : "bg-paper hover:bg-ink hover:text-paper"
              }`}
            >
              {action.label}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
