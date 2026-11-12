import type { FigureModule } from "@/figures/types";
import { BenchProvider } from "@/store/BenchProvider";
import { ActionRail } from "./ActionRail";
import { ConceptPanel } from "./ConceptPanel";
import { Hud } from "./Hud";
import { LensSwitch } from "./LensSwitch";
import { Sidebar } from "./Sidebar";
import { StageHeader } from "./StageHeader";

// One figure's bench: index, header + readout, build steps beside the stage, then lens and concept.
// Knows nothing about any particular figure; everything figure-specific comes in through `figureModule`.
export function Workbench({ figureModule }: { figureModule: FigureModule }) {
  const { content: figure, Stage, Sandbox, Readout = Hud } = figureModule;
  const config = { stepIds: figure.steps.map((s) => s.id), openOnStep: figure.openOnStep, screenFromStep: figure.screenFromStep };

  return (
    <div className="grid min-h-screen grid-cols-[minmax(0,1fr)] content-start lg:grid-cols-[240px_minmax(0,1fr)] lg:folded:grid-cols-[64px_minmax(0,1fr)] lg:content-stretch">
      <Sidebar activeId={figure.id} />

      {/* Keyed by figure so each figure opens on its own fresh bench state. */}
      <BenchProvider key={figure.id} config={config}>
        <main className="flex min-w-0 flex-col gap-6 p-4 lg:p-8">
          <StageHeader figure={figure} readout={<Readout steps={figure.steps} />} />

          <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[180px_minmax(0,1fr)]">
            <ActionRail steps={figure.steps} onScreenCaption={figure.onScreenCaption} />
            <Stage />
          </div>

          <div className="border-t-[1.5px] border-ink/20 pt-4">
            <LensSwitch />
          </div>

          <div className="border-t-[1.5px] border-ink/20 pt-4">
            <ConceptPanel figure={figure} sandbox={<Sandbox initialCode={figure.tryIt.code} />} />
          </div>
        </main>
      </BenchProvider>
    </div>
  );
}
