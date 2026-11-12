"use client";

import type { Lensed } from "@/content/types";
import { CodeSandbox, type SandboxFeedback } from "@/components/workbench/CodeSandbox";
import { canShowOnScreen } from "@/store/bench";
import { useBench } from "@/store/BenchProvider";
import { usePageSource } from "./pageStore";
import { classifyEdit, parsePageSource, RERUNS, type EditKind } from "./source";

// What re-ran after each kind of edit, told in both lenses.
const RERAN: Record<Exclude<EditKind, "none">, Lensed> = {
  text: {
    code: "Text changed: DOM rebuilt → layout → paint re-ran.",
    vibe: "Words changed: the frame was rebuilt, re-measured and repainted.",
  },
  color: {
    code: "Colour changed: CSSOM updated → paint re-ran. The DOM didn't change.",
    vibe: "Paint changed: only the finishes and the paint job were redone.",
  },
};

const IDLE_HINT = "Change the heading, the text or the colour. The bench updates as you type.";
const NOT_PAINTED = "Run the build up to Paint to see it on the page.";

// Fig. 01's sandbox: edits the page source, then flashes the layers that edit re-runs.
export function BrowserSandbox({ initialCode }: { initialCode: string }) {
  const flash = useBench((s) => s.flash);
  const painted = useBench(canShowOnScreen);

  const run = (code: string): SandboxFeedback | null => {
    const parsed = parsePageSource(code);
    if (!parsed.ok) return { kind: "error", message: `${parsed.error} The bench keeps the last version that worked.` };

    const { page, setPage } = usePageSource.getState();
    const kind = classifyEdit(page, parsed.page);
    if (kind === "none") return null;

    setPage(parsed.page);
    flash(RERUNS[kind]);
    return { kind: "ok", message: RERAN[kind] };
  };

  return (
    <CodeSandbox
      initialCode={initialCode}
      run={run}
      idleHint={IDLE_HINT}
      note={painted ? undefined : NOT_PAINTED}
      label="Page markup. Edit the heading, paragraph or colour."
    />
  );
}
