import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { allFigures, findFigureRef } from "@/content/benchIndex";
import { ComingSoon } from "@/components/workbench/ComingSoon";
import { Workbench } from "@/components/workbench/Workbench";
import { getFigureModule } from "@/figures/registry";

// Every figure in the index gets a page at build time; any other id is a 404 (see notFound below).
export function generateStaticParams() {
  return allFigures.map((f) => ({ id: f.id }));
}

// Opt this route out of Next's dev-only instant-navigation check. In Next 16.4 the check can't finish
// on this route ("a Client Component in a parent segment prevented the page from rendering"), even
// though every figure is prerendered from generateStaticParams. This only turns off that dev check;
// the pages are still built ahead of time. Revisit when upgrading Next.
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/fig/[id]">): Promise<Metadata> {
  const fig = findFigureRef((await params).id);
  return fig ? { title: `Fig. ${fig.number} · ${fig.title} — VisualCon` } : {};
}

type Params = PageProps<"/fig/[id]">["params"];

// Reading the URL happens inside Suspense, so navigating between figures never blocks on it.
export default function FigurePage({ params }: PageProps<"/fig/[id]">) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-paper" aria-busy="true" />}>
      <Figure params={params} />
    </Suspense>
  );
}

async function Figure({ params }: { params: Params }) {
  const { id } = await params;
  const ref = findFigureRef(id);
  if (!ref) notFound();

  const figureModule = getFigureModule(id);
  return figureModule ? <Workbench figureModule={figureModule} /> : <ComingSoon figure={ref} />;
}
