import Link from "next/link";
import type { FigureRef } from "@/content/figures";
import { Sidebar } from "./Sidebar";

// A figure that's in the index but has no bench yet.
export function ComingSoon({ figure }: { figure: FigureRef }) {
  return (
    <div className="grid min-h-screen grid-cols-[minmax(0,1fr)] content-start lg:grid-cols-[240px_minmax(0,1fr)] lg:content-stretch">
      <Sidebar activeId={figure.id} />

      <main className="flex min-w-0 flex-col p-4 lg:p-8">
        <h1 className="font-mono text-sm font-semibold">
          Fig. {figure.number} — {figure.title}
        </h1>
        <p className="mt-0.5 font-mono text-xs text-ink-muted">{figure.subtitle}</p>

        <div className="mt-10 grid min-h-[320px] place-items-center rounded-md border-[1.5px] border-dashed border-ink/40 p-8 text-center">
          <div className="max-w-sm">
            <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">On the drawing board</p>
            <p className="mt-3 text-sm leading-relaxed">
              This bench isn&apos;t built yet. Start with the browser chassis: everything here builds on it.
            </p>
            <Link
              href="/fig/browser"
              className="mt-5 inline-block rounded-full border-[1.5px] border-ink px-3 py-1 font-mono text-xs transition-colors hover:bg-ink hover:text-paper"
            >
              Open Fig. 01 · The Browser Chassis
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
