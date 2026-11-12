"use client";

import { AnimatePresence, motion } from "motion/react";
import type { BuildStep, Lensed } from "@/content/types";
import { pill } from "@/components/ui/pill";
import { StepNumber } from "@/components/ui/StepNumber";
import { Tooltip } from "@/components/ui/Tooltip";
import { canShowOnScreen } from "@/store/bench";
import { useBench } from "@/store/BenchProvider";
import { useLens } from "@/store/settings";

type ActionRailProps = { steps: BuildStep[]; onScreenCaption?: Lensed };

// Ordered steps that build the figure, the camera toggles, and the caption for the last action.
export function ActionRail({ steps, onScreenCaption }: ActionRailProps) {
  return (
    <div className="flex flex-col gap-3">
      <ol className="flex flex-wrap gap-2">
        <StepButtons steps={steps} />
        <ViewToggles showOnScreenToggle={!!onScreenCaption} />
      </ol>
      <Caption steps={steps} onScreenCaption={onScreenCaption} />
    </div>
  );
}

// Clicking a step runs the bench up (or back) to it. Each carries its number; steps already run go quiet.
function StepButtons({ steps }: { steps: BuildStep[] }) {
  const buildStep = useBench((s) => s.buildStep);
  const setBuildStep = useBench((s) => s.setBuildStep);

  return steps.map((step, i) => {
    const state = i === buildStep ? "on" : i < buildStep && i > 0 ? "done" : "off";
    return (
      <li key={step.id}>
        <button type="button" aria-pressed={i === buildStep} onClick={() => setBuildStep(i)} className={pill(state, "inline-flex items-center pl-1.5")}>
          <StepNumber n={i + 1} />
          {step.label}
        </button>
      </li>
    );
  });
}

export function ViewToggles({ showOnScreenToggle }: { showOnScreenToggle: boolean }) {
  const exploded = useBench((s) => s.exploded);
  const toggleExploded = useBench((s) => s.toggleExploded);
  const onScreen = useBench((s) => s.onScreen);
  const toggleOnScreen = useBench((s) => s.toggleOnScreen);
  const canShow = useBench(canShowOnScreen);

  return (
    <>
      <li>
        <Tooltip content="Pull the layers apart to see what's inside">
          <button type="button" aria-pressed={exploded} onClick={toggleExploded} className={pill(exploded ? "on" : "off")}>
            Exploded view
          </button>
        </Tooltip>
      </li>
      {showOnScreenToggle && (
        <li>
          {/* Only a painted page has anything to show on a screen. aria-disabled (not disabled) keeps
              the button hoverable and focusable, so the tooltip can say why. */}
          <Tooltip content={canShow ? "See the finished page on a monitor" : "Nothing painted yet. Run the build up to Paint first."}>
            <button
              type="button"
              aria-pressed={onScreen}
              aria-disabled={!canShow}
              onClick={toggleOnScreen}
              className={pill(onScreen ? "on" : canShow ? "off" : "disabled")}
            >
              View on screen
            </button>
          </Tooltip>
        </li>
      )}
    </>
  );
}

// Act → react → one-line cause.
function Caption({ steps, onScreenCaption }: ActionRailProps) {
  const lens = useLens();
  const buildStep = useBench((s) => s.buildStep);
  const onScreen = useBench((s) => s.onScreen);
  const caption =
    onScreen && onScreenCaption
      ? { key: `on-screen-${lens}`, text: onScreenCaption[lens] }
      : { key: `${steps[buildStep].id}-${lens}`, text: steps[buildStep].caption[lens] };

  return (
    <div className="min-h-[4.5rem] rounded-md border-[1.5px] border-ink bg-paper p-3" aria-live="polite">
      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={caption.key}
          className="text-sm leading-relaxed"
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.18 }}
        >
          {caption.text}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
