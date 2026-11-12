import type { Figure } from "@/content/types";
import { Label } from "./Label";
import { LensText } from "./LensText";

// Figure title on the left; hook and live readout on the right. The readout is passed in,
// since figures whose numbers depend on the reader's edits supply their own.
export function StageHeader({ figure, readout }: { figure: Figure; readout: React.ReactNode }) {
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
        {readout}
      </div>
    </header>
  );
}
