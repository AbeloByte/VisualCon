"use client";

import { motion } from "motion/react";
import { useBench } from "@/store/BenchProvider";

// How far through the open figure the reader is: a thin bar and "step of steps", under its name in the
// sidebar. Reads the bench, so it only renders inside a figure's BenchProvider.
export function LessonProgress({ total }: { total: number }) {
  const step = useBench((s) => s.buildStep) + 1;
  return (
    <span className="mt-2 flex items-center gap-2" aria-label={`Step ${step} of ${total}`}>
      <span className="h-1 flex-1 overflow-hidden rounded-full bg-ink/10">
        <motion.span
          className="block h-full origin-left rounded-full bg-cobalt-bright"
          initial={false}
          animate={{ scaleX: step / total }}
          transition={{ type: "spring", bounce: 0, duration: 0.5 }}
        />
      </span>
      <span className="font-mono text-[10px] tabular-nums text-ink-muted">
        {step}/{total}
      </span>
    </span>
  );
}
