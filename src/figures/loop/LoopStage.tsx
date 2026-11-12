"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion, MotionConfig, useTransform, type MotionValue } from "motion/react";
import { BenchSwitch } from "@/components/stage/BenchSwitch";
import { ISO_TILT, liftOnScreen, SLAB_DEPTH, stageSpring } from "@/components/stage/iso";
import { Slab } from "@/components/stage/Slab";
import { useElementWidth } from "@/components/stage/useElementWidth";
import { useTurntable } from "@/components/stage/useTurntable";
import type { Lens } from "@/content/types";
import { placeStage, type StageModel } from "@/lib/stagePlacement";
import { useBench } from "@/store/BenchProvider";
import { useLens } from "@/store/settings";
import { LoopTrace } from "./LoopTrace";
import { useActiveRun, useRun } from "./runStore";
import {
  bay, cornerOf, FLOOR, laneSlot, project, QUEUE_SLOTS, ROUTES, spotOf, STATION_IDS, STATIONS, TOKEN,
  type Station, type StationId,
} from "./machine";
import type { Job, Machine, Note } from "./sim";

// Fig. 04: the event loop as one machine on a tray. Each build step is one move of the machine: jobs are
// tiles that slide from station to station. Collapsed, the stations sit flat on the tray; exploded, they
// lift off it and show the wiring painted underneath: the routes those tiles take.

const LIFT = 72; // how high the stations float when exploded
const TRAY = { inset: -20, z: -12 };
const DROP = 60; // a new stack frame falls into place from this high; a finished one lifts off by as much

// Measured footprint of the exploded model and its callouts, from the stage centre.
const MODEL: StageModel = {
  extent: { left: 385, top: 200, width: 750, height: 385 },
  collapsed: { top: 135, bottom: 175 },
  minScale: 0.4, // the widest bench: a phone needs it smaller than the others
};

// Placed on the floor by its centre. Children are drawn in the station's own px, top-left origin.
function placed(s: Station) {
  return { left: FLOOR.width / 2 + s.x - s.width / 2, top: FLOOR.height / 2 + s.y - s.height / 2, width: s.width, height: s.height };
}

// The loop's disc: the same face-plus-underside build as a Slab, but round.
function Disc({ active, dim, children }: { active: boolean; dim: boolean; children: React.ReactNode }) {
  return (
    <>
      <div className="absolute inset-0 rounded-full bg-slab" style={{ transform: `translateZ(${-SLAB_DEPTH}px)` }} />
      <div
        className={`absolute inset-0 overflow-hidden rounded-full border-[1.5px] bg-paper transition-colors duration-300 ${
          active ? "border-cobalt-bright outline-2 outline-cobalt-bright" : "border-ink"
        }`}
      >
        {children}
        <div className={`pointer-events-none absolute inset-0 bg-paper transition-opacity duration-300 ${dim ? "opacity-75" : "opacity-0"}`} />
      </div>
    </>
  );
}

function StackArt({ empty }: { empty: boolean }) {
  return (
    <div className="absolute inset-3 flex items-center justify-center rounded border-[1.5px] border-dashed border-ink/40">
      <span className={`font-mono text-[10px] uppercase tracking-widest text-ink-muted transition-opacity ${empty ? "" : "opacity-0"}`}>
        empty
      </span>
    </div>
  );
}

const API_CHIPS: Record<Lens, string[]> = {
  code: ["timer", "network", "DOM"],
  vibe: ["timer", "oven", "door"],
};

function WebApisArt({ lens }: { lens: Lens }) {
  return API_CHIPS[lens].map((chip, k) => (
    <div key={chip} className="absolute flex items-end justify-center rounded border-[1.5px] border-ink bg-tray pb-1.5" style={bay(k)}>
      <span className="font-mono text-[9px] uppercase">{chip}</span>
    </div>
  ));
}

// A conveyor lane: slots, flowing left into the loop. The front of the queue is the slot by the arrow.
function LaneArt({ lane, tint }: { lane: Station; tint: string }) {
  return (
    <div className={`absolute inset-0 ${tint}`}>
      <span aria-hidden className="absolute left-2 top-1/2 -translate-y-1/2 font-mono text-sm leading-none text-ink">‹</span>
      {Array.from({ length: QUEUE_SLOTS }, (_, k) => (
        <div
          key={k}
          className="absolute top-1/2 h-7 -translate-y-1/2 rounded border-[1.5px] border-dashed border-ink/40"
          style={laneSlot(lane, k)}
        />
      ))}
    </div>
  );
}

// A ring with one arrowhead: the loop goes round, and only one way. It turns once per callback it hands over.
function LoopArt({ ticks }: { ticks: number }) {
  return (
    <motion.svg
      viewBox="-50 -50 100 100"
      className="absolute inset-0 h-full w-full"
      aria-hidden
      initial={false}
      animate={{ rotate: ticks * 360 }}
      transition={{ type: "spring", bounce: 0, duration: 1.1 }}
    >
      <circle r="30" fill="none" className="stroke-ink" strokeWidth="1.5" strokeDasharray="150 39" transform="rotate(-60)" />
      <path d="M 26 -15 l 8 -2 l -1 8" fill="none" className="stroke-ink" strokeWidth="1.5" strokeLinejoin="round" />
      <circle r="4" className="fill-cobalt" />
    </motion.svg>
  );
}

function StationArt({ id, lens, machine }: { id: StationId; lens: Lens; machine: Machine }) {
  switch (id) {
    case "stack":
      return <StackArt empty={machine.stack.length === 0} />;
    case "webapis":
      return <WebApisArt lens={lens} />;
    case "microtasks":
      return <LaneArt lane={STATIONS.microtasks} tint="bg-cobalt/10" />;
    case "tasks":
      return <LaneArt lane={STATIONS.tasks} tint="bg-warning/15" />;
    case "loop":
      return <LoopArt ticks={machine.ticks} />;
  }
}

// Every job in the machine, with where it sits.
function jobsOf(m: Machine) {
  const at = (station: StationId, jobs: Job[]) => jobs.map((job, i) => ({ job, spot: spotOf(station, i) }));
  return [...at("stack", m.stack), ...at("webapis", m.timers), ...at("microtasks", m.microtasks), ...at("tasks", m.tasks)];
}

// One job as a tile. Keyed by job id, so when a callback moves on (timer → task queue → stack) the same
// tile slides across instead of one vanishing and another appearing.
function JobToken({ job, x, y, z }: { job: Job; x: number; y: number; z: number }) {
  return (
    <motion.div
      className="absolute"
      style={{
        width: TOKEN.width,
        height: TOKEN.height,
        left: FLOOR.width / 2 - TOKEN.width / 2,
        top: FLOOR.height / 2 - TOKEN.height / 2,
        transformStyle: "preserve-3d",
      }}
      initial={{ x, y, z: z + DROP, opacity: 0 }}
      animate={{ x, y, z, opacity: 1 }}
      exit={{ z: z + DROP, opacity: 0 }}
      transition={stageSpring}
    >
      <Slab>
        <span
          className={`absolute inset-0 flex items-center justify-center whitespace-nowrap font-mono text-[11px] font-bold ${
            job.callback ? "text-cobalt" : "text-ink"
          }`}
        >
          {job.label}
        </span>
      </Slab>
    </motion.div>
  );
}

function describe(m: Machine) {
  const list = (jobs: Job[]) => (jobs.length ? jobs.map((j) => j.label).join(", ") : "empty");
  return `Event loop machine. Call stack: ${list(m.stack)}. Timers: ${list(m.timers)}. Microtask queue: ${list(m.microtasks)}. Task queue: ${list(m.tasks)}.`;
}

// The wiring on the tray, in floor px. Route names only show once the stations are lifted out of the way.
function Routes({ exploded, lens }: { exploded: boolean; lens: Lens }) {
  const { width: w, height: h } = FLOOR;
  return (
    <svg viewBox={`${-w / 2} ${-h / 2} ${w} ${h}`} className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
      <defs>
        <marker id="loop-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" orient="auto">
          <path d="M 0 0 L 8 4 L 0 8 z" className="fill-ink-muted" />
        </marker>
      </defs>
      {ROUTES.map(({ id, from, to, label }) => {
        const vertical = from[0] === to[0];
        const [mx, my] = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
        return (
          <g key={id}>
            <line
              x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]}
              className="stroke-ink-muted" strokeWidth="1.5" strokeDasharray="4 3" markerEnd="url(#loop-arrow)"
            />
            <text
              x={vertical ? mx + 8 : mx}
              y={vertical ? my : my - 7}
              textAnchor={vertical ? "start" : "middle"}
              dominantBaseline={vertical ? "middle" : "auto"}
              className="fill-ink font-mono text-[9px] uppercase transition-opacity duration-500"
              style={{ opacity: exploded ? 1 : 0 }}
            >
              {label[lens]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// A callout for one station: a leader line from its corner, then its name. It follows the turntable
// frame by frame (motion values, no re-render) and springs up and down with the explode.
function StationPin({ station, lift, turn, lens }: { station: Station; lift: number; turn: MotionValue<number>; lens: Lens }) {
  const at = cornerOf(station, station.pin.corner);
  const x = useTransform(turn, (t) => project(at.x, at.y, 0, t).x);
  const y = useTransform(turn, (t) => project(at.x, at.y, 0, t).y);
  const left = station.pin.side === "left";

  return (
    <motion.div className="pointer-events-none absolute left-0 top-0" style={{ x, y }}>
      <motion.div initial={false} animate={{ y: -liftOnScreen(lift) }} transition={stageSpring}>
        <div className={`flex items-center ${left ? "-translate-x-full flex-row-reverse" : ""}`}>
          <span className="block h-[1.5px] w-8 -translate-y-1/2 bg-ink" />
          <span className="-translate-y-1/2 whitespace-nowrap rounded-full border-[1.5px] border-ink bg-paper px-2 py-0.5 font-mono text-[10px] uppercase">
            {station.name[lens]}
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
}

// The one thing to notice on this move, pinned above the tile that moved. It waits for the tile to land.
function NotePin({ note, machine, lift, turn, lens }: { note: Note; machine: Machine; lift: number; turn: MotionValue<number>; lens: Lens }) {
  const spot = jobsOf(machine).find(({ job }) => job.id === note.jobId)?.spot;
  const z = lift + SLAB_DEPTH + 1 + (spot?.z ?? 0);
  const x = useTransform(turn, (t) => (spot ? project(spot.x, spot.y, z, t).x : 0));
  const y = useTransform(turn, (t) => (spot ? project(spot.x, spot.y, z, t).y : 0));
  if (!spot) return null;

  return (
    <motion.div className="pointer-events-none absolute left-0 top-0" style={{ x, y }}>
      <motion.div
        className="flex -translate-x-1/2 -translate-y-full flex-col items-center"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, transition: { duration: 0.1 } }}
        transition={{ delay: 0.45, duration: 0.25 }}
      >
        <span className="whitespace-nowrap rounded-full bg-cobalt-bright px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-white">
          {note.text[lens]}
        </span>
        <span className="block h-6 w-[1.5px] bg-cobalt-bright" />
      </motion.div>
    </motion.div>
  );
}

// The rail drives the demo, so touching it while the reader's own program is playing goes back to the
// demo. Leaving the figure does too, so it always opens on the demo.
function useDemoOnRail() {
  const buildStep = useBench((s) => s.buildStep);
  const backToDemo = useRun((s) => s.backToDemo);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    backToDemo();
  }, [buildStep, backToDemo]);
  useEffect(() => backToDemo, [backToDemo]);
}

export function LoopStage() {
  const lens = useLens();
  const exploded = useBench((s) => s.exploded);
  const toggleExploded = useBench((s) => s.toggleExploded);
  const { mode, step } = useActiveRun();
  const { id: stepId, machine, focus, note } = step;
  // In the lesson, the parts the text isn't about step back, so the eye goes where the text points.
  const spotlight = "spotlight" in step && step.spotlight === true;
  useDemoOnRail();
  const { ref: frameRef, width } = useElementWidth<HTMLDivElement>(MODEL.extent.width);
  const { turn, handlers: turntable } = useTurntable();
  const rotateZ = useTransform(turn, (t) => ISO_TILT.z + t);

  const lift = exploded ? LIFT : 0;
  const placement = placeStage(width, { exploded, onScreen: false, cardBeside: false }, MODEL);

  return (
    <MotionConfig reducedMotion="user">
      <div id="loop-stage" className="flex scroll-mt-4 flex-col gap-3">
        <div
          ref={frameRef}
          className="relative touch-pan-y overflow-hidden rounded-md" // sideways drags turn the model; vertical ones still scroll
          style={{ height: placement.frameHeight }}
          {...turntable}
        >
          <BenchSwitch model="event loop" exploded={exploded} turnable onToggle={toggleExploded} />
          <motion.div
            className="pointer-events-none absolute left-0 top-0"
            initial={false}
            animate={{ x: placement.x, y: placement.y, scale: placement.scale }}
            transition={stageSpring}
          >
            <motion.div
              className="absolute"
              role="img"
              aria-label={describe(machine)}
              style={{
                width: FLOOR.width,
                height: FLOOR.height,
                left: -FLOOR.width / 2,
                top: -FLOOR.height / 2,
                transformStyle: "preserve-3d",
                rotateX: ISO_TILT.x,
                rotateZ,
              }}
            >
              <div className="absolute" style={{ inset: TRAY.inset, transform: `translateZ(${TRAY.z}px)`, transformStyle: "preserve-3d" }}>
                <Slab tint />
                <div className="absolute" style={{ inset: -TRAY.inset }}>
                  <Routes exploded={exploded} lens={lens} />
                </div>
              </div>

              {STATION_IDS.map((id, i) => {
                const s = STATIONS[id];
                const active = focus.includes(id);
              const dim = spotlight && !active;
                return (
                  <motion.div
                    key={id}
                    className="absolute"
                    style={{ ...placed(s), transformStyle: "preserve-3d" }}
                    initial={false}
                    animate={{ z: lift }}
                    transition={{ ...stageSpring, delay: (exploded ? i : STATION_IDS.length - 1 - i) * 0.04 }}
                  >
                    {s.round ? (
                      <Disc active={active} dim={dim}>
                        <StationArt id={id} lens={lens} machine={machine} />
                      </Disc>
                    ) : (
                      <Slab active={active} dim={dim}>
                        <StationArt id={id} lens={lens} machine={machine} />
                      </Slab>
                    )}
                  </motion.div>
                );
              })}

              <AnimatePresence initial={false}>
                {jobsOf(machine).map(({ job, spot }) => (
                  <JobToken key={job.id} job={job} x={spot.x} y={spot.y} z={lift + SLAB_DEPTH + 1 + spot.z} />
                ))}
              </AnimatePresence>
            </motion.div>

            {STATION_IDS.map((id) => (
              <StationPin key={id} station={STATIONS[id]} lift={lift} turn={turn} lens={lens} />
            ))}
            <AnimatePresence>
              {note && <NotePin key={`${mode}-${stepId}-${exploded}`} note={note} machine={machine} lift={lift} turn={turn} lens={lens} />}
            </AnimatePresence>
          </motion.div>
        </div>
        <LoopTrace />
      </div>
    </MotionConfig>
  );
}
