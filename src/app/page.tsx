import { browserChassis } from "@/content/figures";
import { Sidebar } from "@/components/workbench/Sidebar";
import { StageHeader } from "@/components/workbench/StageHeader";
import { ActionRail } from "@/components/workbench/ActionRail";
import { BrowserStage } from "@/components/stage/BrowserStage";
import { LensSwitch } from "@/components/workbench/LensSwitch";
import { ConceptPanel } from "@/components/workbench/ConceptPanel";

export default function Home() {
  const figure = browserChassis;

  return (
    <div className="grid min-h-screen grid-cols-[minmax(0,1fr)] content-start lg:grid-cols-[240px_minmax(0,1fr)] lg:content-stretch">
      <Sidebar activeId={figure.id} />

      <main className="flex min-w-0 flex-col gap-6 p-4 lg:p-8">
        <StageHeader figure={figure} />

        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[180px_minmax(0,1fr)]">
          <ActionRail steps={figure.steps} />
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
