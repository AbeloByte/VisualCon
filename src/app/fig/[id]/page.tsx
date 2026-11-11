import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { allFigures, builtFigures } from "@/content/figures";
import { ComingSoon } from "@/components/workbench/ComingSoon";
import { Workbench } from "@/components/workbench/Workbench";

// Every figure in the index gets a page at build time; any other id is a 404 (see notFound below).
export function generateStaticParams() {
  return allFigures.map((f) => ({ id: f.id }));
}

export async function generateMetadata({ params }: PageProps<"/fig/[id]">): Promise<Metadata> {
  const { id } = await params;
  const fig = allFigures.find((f) => f.id === id);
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
  const ref = allFigures.find((f) => f.id === id);
  if (!ref) notFound();

  const figure = builtFigures[id];
  return figure ? <Workbench figure={figure} /> : <ComingSoon figure={ref} />;
}
