"use client"; // Error boundaries must be Client Components

import { useEffect } from "react";
import Link from "next/link";
import { pill } from "@/components/ui/pill";

// Shown when something on the bench throws while rendering. Keeps the bench's look and offers a way back.
export default function BenchError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest = error instanceof Error && "digest" in error ? String(error.digest) : null;

  return (
    <main className="grid min-h-screen place-items-center p-6">
      <div className="max-w-md rounded-md border-[1.5px] border-signal p-6">
        <p className="font-mono text-xs uppercase tracking-widest text-signal">Fault on the bench</p>
        <h1 className="mt-2 text-xl font-semibold">Something on this figure broke.</h1>
        <p className="mt-2 text-sm leading-relaxed">
          The rest of VisualCon is fine. Try running this figure again, or go back to the first one.
        </p>
        {digest && <p className="mt-3 font-mono text-[11px] text-ink-muted">ref {digest}</p>}
        <div className="mt-5 flex flex-wrap gap-2">
          <button type="button" onClick={retry} className={pill("on")}>
            Run it again
          </button>
          <Link href="/fig/browser" className={pill()}>
            Fig. 01 · The Browser Chassis
          </Link>
        </div>
      </div>
    </main>
  );
}
