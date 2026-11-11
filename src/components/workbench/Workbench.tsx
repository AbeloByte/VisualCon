import type { Figure } from "@/content/figures";
import { BrowserStage } from "@/components/stage/BrowserStage";
import { ActionRail } from "./ActionRail";
import { ConceptPanel } from "./ConceptPanel";
import { LensSwitch } from "./LensSwitch";
import { Sidebar } from "./Sidebar";
import { StageHeader } from "./StageHeader";

// One figure's bench: index, header + readout, build steps beside the stage, then lens and concept.
export function Workbench({ figure }: { figure: Figure }) {
  return (
    <div className="grid min-h-screen grid-cols-[minmax(0,1fr)] content-start lg:grid-cols-[240px_minmax(0,1fr)] lg:content-stretch">
      <Sidebar activeId={figure.id} />

      <main className="flex min-w-0 flex-col gap-6 p-4 lg:p-8">
        <StageHeader figure={figure} />

        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[180px_minmax(0,1fr)]">
          <ActionRail steps={figure.steps} onScreenCaption={figure.onScreenCaption} />
          <BrowserStage />
        </div>

        <div className="border-t-[1.5px] border-ink/20 pt-4">
          <LensSwitch />
        </div>

        <div className="border-t-[1.5px] border-ink/20 pt-4">
          <ConceptPanel figure={figure} />
        </div>
      </main>
    </div>
  );
}
