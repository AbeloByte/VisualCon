"use client";

import type { BuildStep, Reading } from "@/content/types";
import { useBench } from "@/store/BenchProvider";

const toneClass: Record<BuildStep["tone"], string> = {
  idle: "text-ink-muted",
  transit: "text-warning",
  work: "text-cobalt-bright",
  ok: "text-terminal",
};

// The readout's look: one strip under the machine, a figure's numbers then the status in its tone colour.
export function Readings({ readout, status, tone }: { readout: Reading[]; status: string; tone: BuildStep["tone"] }) {
  const rows = [...readout.map((r) => ({ ...r, tone: "" })), { label: "Status", value: status, tone: toneClass[tone] }];
  return (
    <dl
      className="flex flex-wrap items-baseline gap-x-6 gap-y-2 rounded-md border-[1.5px] border-ink/20 px-3 py-2"
      aria-label="Live readings"
      aria-live="polite"
    >
      {rows.map((r) => (
        <div key={r.label} className="flex items-baseline gap-2">
          <dt className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">{r.label}</dt>
          <dd className={`font-mono text-base font-bold leading-tight transition-colors ${r.tone}`}>{r.value}</dd>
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
