"use client";

import { useState } from "react";
import { AnimatePresence, m } from "motion/react";
import type { BuildStep, DeepNote, Figure, Lensed } from "@/content/types";
import { pill } from "@/components/ui/pill";
import { StepNumber } from "@/components/ui/StepNumber";
import { Tooltip } from "@/components/ui/Tooltip";
import { canShowOnScreen } from "@/store/bench";
import { useBench } from "@/store/BenchProvider";
import { useLens } from "@/store/settings";

type ActionRailProps = { steps: BuildStep[]; onScreenCaption?: Lensed; deeper?: DeepNote[]; deepView?: Figure["deepView"] };

// The figure's controls, laid out so they explain themselves: the numbered steps under a label that says
// they're clickable and in order, then the caption with Back / Next, then the view switches on a row of
// their own (they change how you look, not what's built). Until the reader's first click, the next step
// pulses gently to show where to start.
export function ActionRail({ steps, onScreenCaption, deeper, deepView }: ActionRailProps) {
  const [touched, setTouched] = useState(false);
  const touch = () => setTouched(true);
  return (
    <div className="flex flex-col gap-3">
      <div>
        <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-ink-muted">
          Steps <span className="normal-case tracking-normal">· click one, or go in order</span>
        </p>
        <ol className="flex flex-wrap gap-2">
          <StepButtons steps={steps} nudge={!touched} onStep={touch} />
        </ol>
      </div>
      <Caption steps={steps} onScreenCaption={onScreenCaption} deeper={deeper} onStep={touch} />
      <ViewRow>
        <ViewToggles
          showOnScreenToggle={!!onScreenCaption}
          deep={deepView && { ...deepView, at: deepView.steps.map((id) => steps.findIndex((s) => s.id === id)) }}
        />
      </ViewRow>
    </div>
  );
}

// Clicking a step runs the bench up (or back) to it. Each carries its number; steps already run go quiet.
function StepButtons({ steps, nudge, onStep }: { steps: BuildStep[]; nudge: boolean; onStep: () => void }) {
  const buildStep = useBench((s) => s.buildStep);
  const setBuildStep = useBench((s) => s.setBuildStep);

  return steps.map((step, i) => {
    const state = i === buildStep ? "on" : i < buildStep && i > 0 ? "done" : "off";
    const next = nudge && i === buildStep + 1;
    return (
      <li key={step.id}>
        <button
          type="button"
          aria-pressed={i === buildStep}
          onClick={() => {
            onStep();
            setBuildStep(i);
          }}
          className={pill(state, `inline-flex items-center pl-1.5 ${next ? "vc-nudge" : ""}`)}
        >
          <StepNumber n={i + 1} />
          {step.label}
        </button>
      </li>
    );
  });
}

// The view switches, on their own row and named as such, so they don't read as more steps.
export function ViewRow({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">View</span>
      <ul className="contents">{children}</ul>
    </div>
  );
}

// A switch's tick box: it shows the button is on or off, not a step.
function Tick({ on }: { on: boolean }) {
  return (
    <span aria-hidden className={`mr-1.5 grid size-3 place-items-center rounded-[3px] border-[1.5px] border-current ${on ? "bg-current" : ""}`}>
      {on && (
        <svg viewBox="0 0 10 10" className="size-2.5 text-paper">
          <path d="M2 5.2 4.2 7.4 8 2.8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </span>
  );
}

type DeepSwitch = { at: number[]; hint: string; elsewhere: string; only?: boolean }; // `at`: the steps that have a deep view

export function ViewToggles({ showOnScreenToggle, deep }: { showOnScreenToggle: boolean; deep?: DeepSwitch }) {
  const exploded = useBench((s) => s.exploded);
  const toggleExploded = useBench((s) => s.toggleExploded);
  const onScreen = useBench((s) => s.onScreen);
  const toggleOnScreen = useBench((s) => s.toggleOnScreen);
  const canShow = useBench(canShowOnScreen);
  const deepOn = useBench((s) => s.deep);
  const toggleDeep = useBench((s) => s.toggleDeep);
  const canDeep = useBench((s) => !!deep?.at.includes(s.buildStep));

  return (
    <>
      {!deep?.only && (
        <li>
          <Tooltip content="Pull the layers apart to see what's inside">
            <button type="button" aria-pressed={exploded} onClick={toggleExploded} className={pill(exploded ? "on" : "off", "inline-flex items-center")}>
              <Tick on={exploded} />
              Exploded view
            </button>
          </Tooltip>
        </li>
      )}
      {deep && (
        <li>
          {/* Stays hoverable and focusable when there's nothing to open, so the tooltip can say where there is. */}
          <Tooltip content={canDeep ? deep.hint : deep.elsewhere}>
            <button
              type="button"
              aria-pressed={deepOn && canDeep}
              aria-disabled={!canDeep}
              onClick={canDeep ? toggleDeep : undefined}
              className={pill(!canDeep ? "disabled" : deepOn ? "on" : "off", "inline-flex items-center")}
            >
              <Tick on={deepOn && canDeep} />
              Deep view
            </button>
          </Tooltip>
        </li>
      )}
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
              className={pill(onScreen ? "on" : canShow ? "off" : "disabled", "inline-flex items-center")}
            >
              <Tick on={onScreen} />
              View on screen
            </button>
          </Tooltip>
        </li>
      )}
    </>
  );
}

// Act → react → one-line cause, with Back / Next under it: the obvious way through, for anyone who
// doesn't know the steps above are clickable. The last step hands over to "Your turn".
function Caption({ steps, onScreenCaption, deeper, onStep }: ActionRailProps & { onStep: () => void }) {
  const lens = useLens();
  const buildStep = useBench((s) => s.buildStep);
  const setBuildStep = useBench((s) => s.setBuildStep);
  const onScreen = useBench((s) => s.onScreen);
  const caption =
    onScreen && onScreenCaption
      ? { key: `on-screen-${lens}`, text: onScreenCaption[lens] }
      : { key: `${steps[buildStep].id}-${lens}`, text: steps[buildStep].caption[lens] };
  const last = buildStep === steps.length - 1;
  const go = (i: number) => {
    onStep();
    setBuildStep(i);
  };
  const scrollTo = (el: HTMLElement | null, block: ScrollLogicalPosition) => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block });
  };
  const toTryIt = () => scrollTo(document.getElementById("try-it"), "center");
  // This step's fine print, if the figure has any: the link opens that note and brings it into view.
  const note = onScreen ? undefined : deeper?.find((n) => n.step === steps[buildStep].id);
  const noteId = note && `deeper-${note.id}`;
  const openNote = (e: React.MouseEvent) => {
    const el = noteId ? document.getElementById(noteId) : null;
    if (!el) return;
    e.preventDefault();
    el.setAttribute("open", ""); // it's a <details>: unfold it
    scrollTo(el, "start");
  };

  return (
    <div className="rounded-md border-[1.5px] border-ink bg-paper p-3">
      <div className="min-h-[4.5rem]" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <m.p
            key={caption.key}
            className="text-sm leading-relaxed"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
          >
            {caption.text}
          </m.p>
        </AnimatePresence>
      </div>
      {note && (
        <a href={`#${noteId}`} onClick={openNote} className="mt-2 inline-block font-mono text-[11px] text-cobalt underline underline-offset-2 hover:text-cobalt-bright">
          Go deeper: {note.title} ↓
        </a>
      )}
      <div className="mt-3 flex items-center gap-2">
        <span className="font-mono text-[10px] text-ink-muted">
          {buildStep + 1} / {steps.length}
        </span>
        <button
          type="button"
          onClick={() => go(buildStep - 1)}
          disabled={buildStep === 0}
          className={`ml-auto ${pill(buildStep === 0 ? "disabled" : "off")}`}
        >
          ◂ Back
        </button>
        {last ? (
          <button type="button" onClick={toTryIt} className={pill("on", "hover:border-cobalt hover:bg-cobalt")}>
            Your turn ✎
          </button>
        ) : (
          // Shows the next step's name, but is named just "Next", so it isn't mistaken for that step's own button.
          <button type="button" onClick={() => go(buildStep + 1)} className={pill("on", "hover:border-cobalt hover:bg-cobalt")}>
            Next<span aria-hidden>: {steps[buildStep + 1].label}</span> ▸
          </button>
        )}
      </div>
    </div>
  );
}
