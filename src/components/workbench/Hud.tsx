"use client";

import type { BuildStep, Reading } from "@/content/types";
import { useBench } from "@/store/BenchProvider";

const toneClass: Record<BuildStep["tone"], string> = {
  idle: "text-ink-muted",
  transit: "text-warning",
  work: "text-cobalt-bright",
  ok: "text-terminal",
};

// The readout's look: a figure's numbers, then the status in its tone colour.
export function Readings({ readout, status, tone }: { readout: Reading[]; status: string; tone: BuildStep["tone"] }) {
  const rows = [...readout.map((r) => ({ ...r, tone: "" })), { label: "Status", value: status, tone: toneClass[tone] }];
  return (
    <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-1 sm:flex-col sm:items-end sm:gap-1.5" aria-live="polite">
      {rows.map((r) => (
        <div key={r.label}>
          <dt className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">{r.label}</dt>
          <dd className={`font-mono text-2xl font-bold leading-tight transition-colors ${r.tone}`}>{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}

// Default live readout: the numbers stored with the current step.
export function Hud({ steps }: { steps: BuildStep[] }) {
  const step = steps[useBench((s) => s.buildStep)];
  return <Readings readout={step.readout} status={step.status} tone={step.tone} />;
}
