import type { Figure } from "@/content/figures";
import { Label } from "./Label";

export function StageHeader({ figure }: { figure: Figure }) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="font-mono text-sm font-semibold">
          Fig. {figure.number} — {figure.title}
        </h1>
        <Label className="mt-0.5">Bench</Label>
      </div>

      <div className="w-full sm:w-auto sm:text-right">
        <p className="font-mono text-xs text-ink-muted">{figure.hook}</p>
        <dl className="mt-2 flex gap-6 sm:flex-col sm:items-end sm:gap-1.5">
          {figure.hud.map((r) => (
            <div key={r.label}>
              <dt className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">{r.label}</dt>
              <dd className="font-mono text-2xl font-bold leading-tight">{r.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </header>
  );
}
