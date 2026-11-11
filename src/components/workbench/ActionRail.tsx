"use client";

import { AnimatePresence, motion } from "motion/react";
import type { BuildStep, Lensed } from "@/content/figures";
import { PAINT_STEP, useBench } from "@/store/bench";

const pill = "rounded-full border-[1.5px] border-ink px-3 py-1 font-mono text-xs transition-colors";

// Ordered steps that build the figure. Clicking a step runs the bench up (or back) to it.
export function ActionRail({ steps, onScreenCaption }: { steps: BuildStep[]; onScreenCaption: Lensed }) {
  const lens = useBench((s) => s.lens);
  const buildStep = useBench((s) => s.buildStep);
  const setBuildStep = useBench((s) => s.setBuildStep);
  const exploded = useBench((s) => s.exploded);
  const toggleExploded = useBench((s) => s.toggleExploded);
  const onScreen = useBench((s) => s.onScreen);
  const toggleOnScreen = useBench((s) => s.toggleOnScreen);
  const painted = buildStep >= PAINT_STEP;
  const caption = onScreen
    ? { id: `on-screen-${lens}`, text: onScreenCaption[lens] }
    : { id: `${steps[buildStep].id}-${lens}`, text: steps[buildStep].caption[lens] };

  return (
    <div className="flex flex-col gap-3">
      <ol className="flex flex-wrap gap-2 lg:flex-col lg:items-start">
        {steps.map((step, i) => {
          const current = i === buildStep;
          const done = i < buildStep && i > 0;
          return (
            <li key={step.id}>
              <button
                type="button"
                aria-pressed={current}
                onClick={() => setBuildStep(i)}
                className={`${pill} ${
                  current ? "bg-ink text-paper" : done ? "bg-paper text-ink-muted hover:bg-ink hover:text-paper" : "bg-paper hover:bg-ink hover:text-paper"
                }`}
              >
                {done && <span aria-hidden>✓ </span>}
                {step.label}
              </button>
            </li>
          );
        })}
        <li className="lg:mt-2">
          <button
            type="button"
            aria-pressed={exploded}
            onClick={toggleExploded}
            className={`${pill} ${exploded ? "bg-ink text-paper" : "bg-paper hover:bg-ink hover:text-paper"}`}
          >
            Exploded view
          </button>
        </li>
        <li>
          {/* Only a painted page has anything to show on a screen. */}
          <button
            type="button"
            aria-pressed={onScreen}
            disabled={!painted}
            onClick={toggleOnScreen}
            className={`${pill} ${
              onScreen
                ? "bg-ink text-paper"
                : painted
                  ? "bg-paper hover:bg-ink hover:text-paper"
                  : "cursor-not-allowed bg-paper opacity-40"
            }`}
          >
            View on screen
          </button>
        </li>
      </ol>

      {/* Act → react → one-line cause, like a bench manual's callout. */}
      <div className="min-h-[4.5rem] rounded-md border-[1.5px] border-ink bg-paper p-2 lg:max-w-[180px]" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={caption.id}
            className="font-mono text-[10px] uppercase leading-snug"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
          >
            {caption.text}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
