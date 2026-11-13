"use client";

import { useEffect } from "react";
import { animate, m, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useLens } from "@/store/settings";
import { BUILD_MS, CLOCK_PARTS, clockAt, hasHappened, TRIP_MOVES, TRIP_MS, type TripMoveId } from "./trip";

// The trip clock: a stopwatch under the map that adds up how long the trip takes, part by part, while the
// courier walks it. Yellow is the trip (data in transit); the dashed blue slot after it is the build that
// Fig. 01 does, drawn to the same scale, so by the end it's plain where the wait goes.

export function TripClock({ move, walk, delay = 0 }: { move: TripMoveId; walk: number; delay?: number }) {
  const lens = useLens();
  const reduced = useReducedMotion();
  const ms = clockAt(move);
  const seconds = reduced ? 0 : walk;

  // The reading counts up while the courier walks, and jumps when the learner jumps.
  const reading = useMotionValue(ms);
  const text = useTransform(reading, (v) => `${Math.round(v)} ms`);
  useEffect(() => {
    if (seconds === 0) {
      reading.set(ms);
      return;
    }
    const run = animate(reading, ms, { duration: seconds, delay, ease: "linear" });
    return () => run.stop();
  }, [ms, seconds, delay, reading]);

  const arrived = move === "check";

  return (
    <div className="w-full rounded-md border-[1.5px] border-ink/20 px-3 py-2" aria-label={`Trip clock: ${ms} milliseconds so far`}>
      <div className="mb-1.5 flex items-baseline gap-2">
        <span className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">Trip clock</span>
        <m.span className="font-mono text-sm font-bold tabular-nums text-warning">{text}</m.span>
        <span className="ml-auto font-mono text-[10px] text-ink-muted">rough times, nearby server</span>
      </div>

      {/* Each part's width is its share of the time. A part fills as the move that does it runs. */}
      <div className="flex gap-1">
        {CLOCK_PARTS.map((part) => {
          const done = hasHappened(move, part.doneBy);
          const now = part.doneBy === move;
          return (
            <div key={part.id} className="min-w-0" style={{ flexGrow: part.ms, flexBasis: 0 }}>
              <div className="relative h-3 overflow-hidden rounded-sm border-[1.5px] border-ink/40">
                <m.div
                  className="absolute inset-0 origin-left bg-warning"
                  initial={false}
                  animate={{ scaleX: done ? 1 : 0 }}
                  transition={{ duration: now ? seconds : 0, delay: now ? delay : 0, ease: "linear" }}
                />
              </div>
              <span className={`mt-0.5 block truncate font-mono text-[9px] leading-tight ${done ? "text-ink" : "text-ink-muted"}`}>
                {part.name[lens]}
                <br />
                {part.ms} ms
              </span>
            </div>
          );
        })}
        <div className="min-w-0" style={{ flexGrow: BUILD_MS, flexBasis: 0 }}>
          <div className={`h-3 rounded-sm border-[1.5px] border-dashed transition-colors ${arrived ? "border-cobalt-bright bg-cobalt-bright/15" : "border-cobalt-bright/40"}`} />
          <span className="mt-0.5 block truncate font-mono text-[9px] leading-tight text-cobalt-bright">
            build
            <br />~{BUILD_MS} ms
          </span>
        </div>
      </div>

      {arrived && (
        <p className="mt-2 text-sm leading-snug">
          {lens === "code" ? (
            <>
              The trip took <strong>{TRIP_MS} ms</strong>. Building the page (Fig. 01) takes about {BUILD_MS} ms. Most of the wait is
              the <strong>trip</strong>: that&rsquo;s why a far-away server, or lots of files, makes a page slow.
            </>
          ) : (
            <>
              Fetching the plans took <strong>{TRIP_MS} ms</strong>. Building the house (Fig. 01) takes about {BUILD_MS}. Most of the
              wait is the <strong>delivery</strong>: a far-away office, or lots of extra sheets, makes it slower.
            </>
          )}
        </p>
      )}
    </div>
  );
}

// How long a move's walk takes, for the clock to count up in step with the courier.
export function walkSeconds(move: TripMoveId, leg: number) {
  return (TRIP_MOVES[move].path.length - 1) * leg;
}
