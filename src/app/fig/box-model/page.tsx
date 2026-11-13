import { Workbench } from "@/components/workbench/Workbench";
import { figureMetadata } from "@/components/workbench/figurePage";
import { boxFigure } from "@/figures/box";

// Its own page, so only this figure's code is downloaded. See figurePage.ts.
export const metadata = figureMetadata("box-model");

export default function Page() {
  return <Workbench figureModule={boxFigure} />;
}
