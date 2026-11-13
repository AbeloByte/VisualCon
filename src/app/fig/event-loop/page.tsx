import { Workbench } from "@/components/workbench/Workbench";
import { figureMetadata } from "@/components/workbench/figurePage";
import { loopFigure } from "@/figures/loop";

// Its own page, so only this figure's code is downloaded. See figurePage.ts.
export const metadata = figureMetadata("event-loop");

export default function Page() {
  return <Workbench figureModule={loopFigure} />;
}
