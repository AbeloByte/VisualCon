import { Workbench } from "@/components/workbench/Workbench";
import { figureMetadata } from "@/components/workbench/figurePage";
import { domFigure } from "@/figures/dom";

// Its own page, so only this figure's code is downloaded. See figurePage.ts.
export const metadata = figureMetadata("dom");

export default function Page() {
  return <Workbench figureModule={domFigure} />;
}
