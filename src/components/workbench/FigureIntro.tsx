import type { FigureRef, Lensed } from "@/content/types";
import { LensSwitch } from "./LensSwitch";
import { LensText } from "./LensText";

// The top of a figure's lesson: which figure it is, its name, the one-line hook as the lead, and the lens
// switch, since the lens changes how the whole lesson is told.
export function FigureIntro({ figure }: { figure: FigureRef & { hook: Lensed } }) {
  return (
    <header>
      <div className="flex items-center justify-between gap-3">
        <p className="font-mono text-xs text-ink-muted">Fig. {figure.number}</p>
        {/* Phone: the switch floats at the bottom of the screen, so the lens can change from anywhere in
            the lesson. Desktop: it sits beside the figure number. */}
        <div className="max-lg:fixed max-lg:bottom-4 max-lg:left-1/2 max-lg:z-50 max-lg:-translate-x-1/2 max-lg:rounded-full max-lg:bg-paper max-lg:shadow-[0_6px_20px_rgb(0_0_0/0.18)]">
          <LensSwitch />
        </div>
      </div>
      <h1 className="mt-1 text-3xl font-semibold leading-tight tracking-tight">{figure.title}</h1>
      <p className="mt-2 text-base leading-snug text-ink-muted">
        <LensText text={figure.hook} />
      </p>
    </header>
  );
}
