import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { allFigures, findFigureRef } from "@/content/benchIndex";
import { ComingSoon } from "@/components/workbench/ComingSoon";
import { isBuilt } from "@/figures/built";

// Figures still on the drawing board. Finished figures have their own page under app/fig/<id>/ (so each
// downloads only its own code); any id that isn't in the index at all is a 404.
export function generateStaticParams() {
  const planned = allFigures.filter((f) => !isBuilt(f.id)).map((f) => ({ id: f.id }));
  // The build needs at least one entry; this one is never linked to and renders the 404.
  return planned.length ? planned : [{ id: "coming-soon" }];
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
  if (!ref || isBuilt(id)) notFound(); // a finished figure is served by its own page, never here
  return <ComingSoon figure={ref} />;
}
