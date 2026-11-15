"use client";

import { useEffect, useState } from "react";
import { animate, m, MotionConfig, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform, type MotionValue } from "motion/react";
import { Box, Screws } from "@/components/stage/Box";
import { ISO_TILT } from "@/components/stage/iso";
import { useElementWidth } from "@/components/stage/useElementWidth";
import { useTurntable } from "@/components/stage/useTurntable";
import { pill } from "@/components/ui/pill";
import { TRIP_FLOOR } from "./trip";
import { EXTENT, MAX_SCALE, Shadows, TRAY, tripFrameHeight, type Footprint } from "./TripStage";

// What every deep view of Fig. 00 shares: a walk that plays by itself, the tray it happens on, and the
// written record underneath that fills in as it goes.

// The courier's walk: `progress` runs 0 → 1 over `legs` equal legs, pausing at each stop for `dwell(stop)`
// seconds so there's time to read. `at` is the last stop reached. With reduced motion there's no walk to
// watch: it starts finished. `dwell` must be a stable function (declare it outside the component).
export function useWalk(legs: number, legSeconds: number, dwell: (stop: number) => number) {
  const reduced = useReducedMotion();
  const progress = useMotionValue(reduced ? 1 : 0);
  const [at, setAt] = useState(reduced ? legs : 0);
  useMotionValueEvent(progress, "change", (t) => setAt(Math.floor(t * legs + 1e-6)));
  useEffect(() => {
    if (reduced) return;
    let run: ReturnType<typeof animate> | undefined;
    let timer: ReturnType<typeof setTimeout>;
    const leg = (i: number) => {
      if (i >= legs) return;
      run = animate(progress, (i + 1) / legs, {
        duration: legSeconds,
        ease: "linear",
        onComplete: () => {
          timer = setTimeout(() => leg(i + 1), dwell(i + 1) * 1000);
        },
      });
    };
    timer = setTimeout(() => leg(0), dwell(0) * 1000);
    return () => {
      run?.stop();
      clearTimeout(timer);
    };
  }, [reduced, progress, legs, legSeconds, dwell]);
  return { progress, at, done: at === legs };
}

// The stage frame and its tray. `floor` is drawn on the tilted floor (the parts); `wires` is painted on the
// tray; `over` is drawn flat on top and follows the turntable (callouts, the courier).
export function DeepFrame({
  label, parts, wires, floor, over,
}: {
  label: string;
  parts: Footprint[];
  wires: React.ReactNode;
  floor: React.ReactNode;
  over: (turn: MotionValue<number>) => React.ReactNode;
}) {
  const { ref, width, measured } = useElementWidth<HTMLDivElement>(EXTENT.width);
  const { turn, handlers } = useTurntable({ limit: 25 });
  const rotateZ = useTransform(turn, (t) => ISO_TILT.z + t);
  const scale = Math.min(MAX_SCALE, width / EXTENT.width);
  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={ref}
        role="img"
        aria-label={label}
        className={`relative touch-pan-y overflow-hidden rounded-md transition-opacity duration-200 ${measured ? "" : "opacity-0"}`}
        style={{ height: tripFrameHeight }}
        {...handlers}
      >
        <div className="pointer-events-none absolute left-0 top-0" style={{ transform: `translate(${width / 2}px, ${EXTENT.top * scale}px) scale(${scale})`, transformOrigin: "0 0" }}>
          <m.div
            className="absolute"
            style={{
              width: TRIP_FLOOR.width,
              height: TRIP_FLOOR.height,
              left: -TRIP_FLOOR.width / 2,
              top: -TRIP_FLOOR.height / 2,
              transformStyle: "preserve-3d",
              rotateX: ISO_TILT.x,
              rotateZ,
            }}
          >
            <div className="absolute" style={{ inset: TRAY.inset, transform: `translateZ(${-TRAY.depth}px)`, transformStyle: "preserve-3d" }}>
              <Box depth={TRAY.depth} tint rounded="rounded-md" front={<span className="absolute inset-x-6 top-1/2 h-px bg-paper/40" />}>
                <Screws />
                <div className="absolute" style={{ inset: -TRAY.inset - 1.5 }}>
                  <Shadows parts={parts} />
                  {wires}
                </div>
              </Box>
            </div>
            {floor}
          </m.div>
          {over(turn)}
        </div>
      </div>
    </MotionConfig>
  );
}

// The written record: each line is lit once that part of the walk has happened.
export function DeepLog({
  title, lines, done, onReplay, tally,
}: {
  title: string;
  lines: { text: string; reached: boolean }[];
  done: boolean;
  onReplay: () => void;
  tally?: React.ReactNode; // a running count beside the title
}) {
  return (
    <div className="mt-3 rounded-md border-[1.5px] border-ink/20 p-3">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">Deep view · {title}</span>
        {tally}
        <button type="button" onClick={onReplay} className={`ml-auto ${pill(done ? "off" : "disabled")}`} disabled={!done}>
          ↻ Replay
        </button>
      </div>
      <ol className="flex flex-col gap-1">
        {lines.map((line, i) => (
          <li key={i} className={`flex gap-2 text-xs leading-relaxed transition-opacity duration-300 ${line.reached ? "" : "opacity-35"}`}>
            <span className={`mt-[3px] grid size-4 shrink-0 place-items-center rounded-full border font-mono text-[9px] font-bold ${line.reached ? "border-cobalt-bright bg-cobalt-bright text-white" : "border-current"}`}>
              {i + 1}
            </span>
            {line.text}
          </li>
        ))}
      </ol>
    </div>
  );
}
