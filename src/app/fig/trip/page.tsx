import { Workbench } from "@/components/workbench/Workbench";
import { figureMetadata } from "@/components/workbench/figurePage";
import { tripFigure } from "@/figures/trip";

// Its own page, so only this figure's code is downloaded. See figurePage.ts.
export const metadata = figureMetadata("trip");

export default function Page() {
  return <Workbench figureModule={tripFigure} />;
}
