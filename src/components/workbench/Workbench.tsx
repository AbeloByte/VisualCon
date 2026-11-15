import type { StoryStep } from "@/content/types";
import type { FigureModule } from "@/figures/types";
import { BenchProvider } from "@/store/BenchProvider";
import { ActionRail } from "./ActionRail";
import { ConceptPanel } from "./ConceptPanel";
import { FigureIntro } from "./FigureIntro";
import { Hud } from "./Hud";
import { LessonProgress } from "./LessonProgress";
import { StoryPanel } from "./StoryPanel";
import { Sidebar } from "./Sidebar";

// One figure's page, laid out like an interactive article: the figure rail on the far left, the lesson as
// the main column you read down, and the machine pinned beside it, reacting to where you are.
// On a phone the machine sits between the introduction and the lesson, so it's on screen from the start.
// Knows nothing about any particular figure; everything figure-specific comes in through `figureModule`.
export function Workbench({ figureModule }: { figureModule: FigureModule }) {
  const { content: figure, Stage, Sandbox, Readout = Hud, guided = false, noReadout = false } = figureModule;
  const config = { stepIds: figure.steps.map((s) => s.id), openOnStep: figure.openOnStep, screenFromStep: figure.screenFromStep };

  return (
    <div className="grid min-h-screen grid-cols-[minmax(0,1fr)] content-start lg:grid-cols-[272px_minmax(0,1fr)] lg:folded:grid-cols-[64px_minmax(0,1fr)]">
      {/* Keyed by figure so each figure opens on its own fresh bench state. The sidebar sits inside it too,
          so it can show how far through this figure's lesson you are. */}
      <BenchProvider key={figure.id} config={config}>
        <Sidebar activeId={figure.id} progress={<LessonProgress total={figure.steps.length} />} />
        {/* The lesson gets a fixed reading width; the machine takes everything else. The last row takes any
            spare height, so the tall machine beside the lesson never opens gaps between its parts. */}
        <main className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-x-8 gap-y-8 p-4 pb-24 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)] lg:grid-rows-[auto_auto_1fr] lg:p-8 xl:grid-cols-[minmax(0,400px)_minmax(0,1fr)]">
          <div className="lg:col-start-1">
            <FigureIntro figure={figure} />
          </div>

          {/* The machine and its live readings span the whole lesson column, pinned as you read. On desktop
              the column is at least a screen tall: the machine is centred in it and the readings sit at
              the bottom, so no empty band opens up under them. */}
          <div className="lg:col-start-2 lg:row-span-3 lg:row-start-1">
            <div className="flex flex-col gap-3 lg:sticky lg:top-8 lg:min-h-[calc(100dvh-4rem)]">
              {/* A size container: stages size their frame from its width in CSS, so it never jumps. */}
              <div className="@container lg:flex lg:flex-1 lg:flex-col lg:justify-center">
                <Stage />
              </div>
              {!noReadout && <Readout steps={figure.steps} />}
            </div>
          </div>

          <div className="min-w-0 lg:col-start-1">
            {guided ? (
              <StoryPanel steps={figure.steps as StoryStep[]} />
            ) : (
              <ActionRail steps={figure.steps} onScreenCaption={figure.onScreenCaption} deeper={figure.deeper} deepView={figure.deepView} />
            )}
          </div>

          {/* A lesson ends on its own summary and keeps its sandbox by the machine, so only figures
              still built from step buttons get the idea-in-brief and sandbox after them. */}
          {!guided && (
            <div className="min-w-0 border-t-[1.5px] border-ink/20 pt-6 lg:col-start-1">
              <ConceptPanel figure={figure} sandbox={<Sandbox initialCode={figure.tryIt.code} />} />
            </div>
          )}
        </main>
      </BenchProvider>
    </div>
  );
}
