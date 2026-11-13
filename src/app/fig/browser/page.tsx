import { Workbench } from "@/components/workbench/Workbench";
import { figureMetadata } from "@/components/workbench/figurePage";
import { browserFigure } from "@/figures/browser";

// Its own page, so only this figure's code is downloaded. See figurePage.ts.
export const metadata = figureMetadata("browser");

export default function Page() {
  return <Workbench figureModule={browserFigure} />;
}
