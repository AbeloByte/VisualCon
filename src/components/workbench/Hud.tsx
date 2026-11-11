"use client";

import type { BuildStep } from "@/content/figures";
import { useBench } from "@/store/bench";

const toneClass: Record<BuildStep["tone"], string> = {
  idle: "text-ink-muted",
  transit: "text-warning",
  work: "text-cobalt-bright",
  ok: "text-terminal",
};

// Live readout: reflects whatever the last build step left on the bench.
export function Hud({ steps, totalLayers }: { steps: BuildStep[]; totalLayers: number }) {
  const step = steps[useBench((s) => s.buildStep)];
  const readings = [
    { label: "Layers", value: `${step.layers}/${totalLayers}`, tone: "" },
    { label: "Nodes", value: String(step.nodes), tone: "" },
    { label: "Status", value: step.status, tone: toneClass[step.tone] },
  ];

  return (
    <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-1 sm:flex-col sm:items-end sm:gap-1.5" aria-live="polite">
      {readings.map((r) => (
        <div key={r.label}>
          <dt className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">{r.label}</dt>
          <dd className={`font-mono text-2xl font-bold leading-tight transition-colors ${r.tone}`}>{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}
