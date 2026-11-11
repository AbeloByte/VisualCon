import type { Figure } from "@/content/figures";
import { Hud } from "./Hud";
import { Label } from "./Label";
import { LensText } from "./LensText";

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
        <p className="font-mono text-xs text-ink-muted">
          <LensText text={figure.hook} />
        </p>
        <Hud steps={figure.steps} totalLayers={5} />
      </div>
    </header>
  );
}
