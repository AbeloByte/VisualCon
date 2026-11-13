"use client";

import { useLayoutEffect, useState } from "react";
import Link from "next/link";
import { animate, AnimatePresence, m, MotionConfig, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "motion/react";
import { Cube, FACES } from "@/components/illustrations/kit";
import { Eyes } from "@/components/illustrations/Mascot";
import { ISO_TILT, project, SLAB_DEPTH } from "@/components/stage/iso";
import { Slab } from "@/components/stage/Slab";
import { useElementWidth } from "@/components/stage/useElementWidth";
import { useTurntable } from "@/components/stage/useTurntable";
import type { Lens } from "@/content/types";
import { pill } from "@/components/ui/pill";
import { useBench } from "@/store/BenchProvider";
import { useLens } from "@/store/settings";
import { trip } from "./content";
import { LaptopScene } from "./LaptopScene";
import { TripClock, walkSeconds } from "./TripClock";
import {
  alongPath, cornerOf, describeMove, DNS_WIRE, hasHappened, moveIndex, ROAD, SERVER_FLOOR_RISE, TRIP_FLOOR, TRIP_LABELS, TRIP_MOVES,
  TRIP_STATION_IDS, TRIP_STATIONS, topOf, type TripMoveId, type TripStation, type TripStationId,
} from "./trip";

// Fig. 00: the trip. The map sits on a tray; the cube courier walks the route each move is about,
// carrying the request out and the page back. Parts the current move isn't about step back.

const TRAY = { inset: -18, z: -10 };
export const LEG = 0.6; // seconds the courier takes per leg of a walk
// The drawing's reach from the stage centre (map, callouts, the courier and its bubble over the server).
export const EXTENT = { width: 720, top: 230, height: 400 };
export const MAX_SCALE = 1.25; // on a wide stage the map grows, so its small print stays readable
// The frame's height in CSS, matching the scale below, so the page lays it out right before any script runs.
// 100cqw is the frame's width: the stage area is a size container (see Workbench).
export const tripFrameHeight = `min(${EXTENT.height * MAX_SCALE}px, calc(100cqw * ${EXTENT.height / EXTENT.width}))`;

// Placed on the floor by its centre. Children are drawn in the station's own px, top-left origin.
function placed(s: TripStation) {
  return { left: TRIP_FLOOR.width / 2 + s.x - s.width / 2, top: TRIP_FLOOR.height / 2 + s.y - s.height / 2, width: s.width, height: s.height };
}

// A point on the floor (or above it), as screen motion values that follow the turntable.
function useProjected(turn: MotionValue<number>, x: number, y: number, z: number) {
  return { x: useTransform(turn, (t) => project(x, y, z, t).x), y: useTransform(turn, (t) => project(x, y, z, t).y) };
}

// ---- Station faces ---------------------------------------------------------------------------------------

function ComputerArt({ typed, locked, received }: { typed: boolean; locked: boolean; received: boolean }) {
  return (
    <div className="absolute inset-2 flex flex-col overflow-hidden rounded border-[1.5px] border-ink bg-paper">
      <div className="flex items-center gap-1 border-b-[1.5px] border-ink px-1.5 py-1">
        {[0, 1, 2].map((k) => (
          <span key={k} className="size-1.5 rounded-full bg-ink/30" />
        ))}
        <span className="ml-1 flex h-3.5 min-w-0 flex-1 items-center gap-0.5 rounded-full border border-ink px-1.5 font-mono text-[7px]">
          {locked && <Padlock size={7} />}
          {typed ? <span className="truncate font-bold">visualcon.dev</span> : <span className="vc-blink h-2 w-px bg-ink" />}
        </span>
      </div>
      <div className="grid flex-1 place-items-center font-mono text-[8px] uppercase tracking-widest text-ink-muted">
        {received ? <span className="rounded-sm bg-warning/30 px-1 font-bold text-ink">HTML</span> : typed ? "loading…" : "new tab"}
      </div>
    </div>
  );
}

function DnsArt({ lens, found }: { lens: Lens; found: boolean }) {
  const row = lens === "code" ? ["visualcon.dev", "203.0.113.7"] : ["VisualCon", "12 Plan St."];
  return (
    <div className="absolute inset-0 flex flex-col gap-1 p-2 font-mono text-[7px] leading-tight">
      <span className="text-[8px] font-bold uppercase tracking-widest">{lens === "code" ? "names → numbers" : "names → streets"}</span>
      <span className="flex justify-between rounded-sm px-1 text-ink-muted">
        <span>{lens === "code" ? "example.com" : "Bakery"}</span>
        <span>{lens === "code" ? "198.51.100.4" : "3 Bun Rd."}</span>
      </span>
      <span className={`flex justify-between rounded-sm px-1 transition-colors duration-300 ${found ? "bg-warning/30 font-bold" : "text-ink-muted"}`}>
        <span>{row[0]}</span>
        <span>{row[1]}</span>
      </span>
    </div>
  );
}

function ServerArt({ lens, busy }: { lens: Lens; busy: boolean }) {
  return (
    <div className="absolute inset-0 flex flex-col justify-between p-2 font-mono leading-tight">
      <span className="text-[8px] font-bold">{lens === "code" ? "visualcon.dev" : "VisualCon"}</span>
      <span className="text-[7px] text-ink-muted">{lens === "code" ? "203.0.113.7" : "12 Plan St."}</span>
      <Leds busy={busy} />
    </div>
  );
}

function Leds({ busy }: { busy: boolean }) {
  return (
    <span className="flex gap-1">
      {[0, 1, 2].map((k) => (
        <span key={k} className={`size-1.5 rounded-full transition-colors duration-300 ${busy ? "bg-terminal" : "bg-ink/25"}`} />
      ))}
    </span>
  );
}

// A router: four arrows out of a hub. It passes packets on, whichever way they're going.
function RouterArt() {
  return (
    <svg viewBox="-20 -20 40 40" className="absolute inset-0 h-full w-full" aria-hidden>
      {[0, 90, 180, 270].map((a) => (
        <path key={a} d="M 5 0 L 13 0 M 10 -3 L 13 0 L 10 3" transform={`rotate(${a})`} fill="none" className="stroke-ink" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      ))}
      <circle r="3" className="fill-cobalt" />
    </svg>
  );
}

function Padlock({ size = 12 }: { size?: number }) {
  return (
    <svg viewBox="0 0 12 14" width={size} height={(size * 14) / 12} aria-hidden className="shrink-0">
      <path d="M3.5 6.5 V4.5 a2.5 2.5 0 0 1 5 0 V6.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <rect x="1.5" y="6.5" width="9" height="6.5" rx="1.2" fill="currentColor" />
    </svg>
  );
}

// ---- Parts --------------------------------------------------------------------------------------------

// A plate, or a disc for a router: the same face-plus-underside build as a Slab, but round.
function RoundSlab({ dim, active, children }: { dim: boolean; active: boolean; children: React.ReactNode }) {
  return (
    <>
      <div className={`absolute inset-0 rounded-full transition-colors duration-300 ${dim ? "bg-tray" : "bg-slab"}`} style={{ transform: `translateZ(${-SLAB_DEPTH}px)` }} />
      <div
        className={`absolute inset-0 overflow-hidden rounded-full border-[1.5px] bg-paper transition-colors duration-300 ${
          active ? "border-cobalt-bright outline-2 outline-cobalt-bright" : dim ? "border-ink/25" : "border-ink"
        }`}
      >
        {children}
        <div className={`pointer-events-none absolute inset-0 bg-paper transition-opacity duration-300 ${dim ? "opacity-75" : "opacity-0"}`} />
      </div>
    </>
  );
}

function Station({ s, lit, spotlit, children }: { s: TripStation; lit: boolean; spotlit: boolean; children: React.ReactNode }) {
  const active = lit && spotlit;
  const dim = !lit;
  if (s.round) {
    return (
      <div className="absolute" style={{ ...placed(s), transformStyle: "preserve-3d" }}>
        <RoundSlab active={active} dim={dim}>
          {children}
        </RoundSlab>
      </div>
    );
  }
  const floors = s.floors ?? 1;
  return (
    <div className="absolute" style={{ ...placed(s), transformStyle: "preserve-3d" }}>
      {Array.from({ length: floors }, (_, k) => (
        <div key={k} className="absolute inset-0" style={{ transform: `translateZ(${k * SERVER_FLOOR_RISE}px)`, transformStyle: "preserve-3d" }}>
          <Slab active={active && k === floors - 1} dim={dim}>
            {k === floors - 1 ? children : <span className="absolute bottom-2 left-2"><Leds busy={false} /></span>}
          </Slab>
        </div>
      ))}
    </div>
  );
}

// The wires painted on the tray. The road through the routers lights up, end to end, once the line is open.
function Wires({ open }: { open: boolean }) {
  const { width: w, height: h } = TRIP_FLOOR;
  const pts = (ids: TripStationId[]) => ids.map((id) => `${TRIP_STATIONS[id].x},${TRIP_STATIONS[id].y}`).join(" ");
  return (
    <svg viewBox={`${-w / 2} ${-h / 2} ${w} ${h}`} className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
      <polyline points={pts(DNS_WIRE)} fill="none" className="stroke-ink-muted" strokeWidth="1.5" strokeDasharray="4 3" />
      <polyline points={pts(ROAD)} fill="none" className="stroke-ink/35" strokeWidth="3" strokeLinejoin="round" />
      <m.polyline
        points={pts(ROAD)}
        fill="none"
        className="stroke-cobalt-bright"
        strokeWidth="3"
        strokeLinejoin="round"
        initial={false}
        animate={{ pathLength: open ? 1 : 0, opacity: open ? 1 : 0 }}
        transition={{ duration: 0.9, ease: "easeInOut" }}
      />
    </svg>
  );
}

// A part's name on a leader line from one of its corners. The server's sits on its top plate.
function Callout({ label, lens, turn, dim }: { label: (typeof TRIP_LABELS)[number]; lens: Lens; turn: MotionValue<number>; dim: boolean }) {
  const s = TRIP_STATIONS[label.at];
  const at = cornerOf(s, label.corner);
  const pos = useProjected(turn, at.x, at.y, topOf(label.at));
  const left = label.side === "left";
  return (
    <m.div className="pointer-events-none absolute left-0 top-0" style={pos}>
      <div className={`flex -translate-y-1/2 items-center transition-opacity duration-300 ${left ? "-translate-x-full flex-row-reverse" : ""} ${dim ? "opacity-40" : ""}`}>
        <span className="block h-[1.5px] w-7 bg-ink" />
        <span className="whitespace-nowrap rounded-full border-[1.5px] border-ink bg-paper px-2 py-0.5 font-mono text-[10px] uppercase">
          {label.name[lens]}
        </span>
      </div>
    </m.div>
  );
}

// The lock on the open line, floating over the middle router.
function LineLock({ turn }: { turn: MotionValue<number> }) {
  const r = TRIP_STATIONS.r2;
  const pos = useProjected(turn, r.x, r.y, 46);
  return (
    <m.div className="pointer-events-none absolute left-0 top-0" style={pos}>
      <m.span
        className="grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[1.5px] border-cobalt-bright bg-paper text-cobalt-bright"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0, opacity: 0 }}
        transition={{ delay: 0.7, type: "spring", bounce: 0.4, duration: 0.5 }}
      >
        <Padlock size={11} />
      </m.span>
    </m.div>
  );
}

// ---- The courier ----------------------------------------------------------------------------------------

export function CourierCube() {
  return (
    <svg viewBox="24 20 72 74" width={44} height={45} aria-hidden className="block">
      <Cube cx={60} cy={40} s={32} h={34} faces={FACES.cobalt} />
      <Eyes x={38} y={61} />
      <path d="M41 74 q5 6 11 4" fill="none" stroke="var(--paper)" strokeWidth={1.6} strokeLinecap="round" />
    </svg>
  );
}

// The courier walks this move's path as `progress` runs 0 → 1. Keyed by move, so each move gets its own path.
// Its shadow stays on the ground while it hops; what it carries rides on its head; it speaks on arrival.
function Courier({
  path, progress, turn, cargo, says, arriveIn,
}: {
  path: TripStationId[];
  progress: MotionValue<number>;
  turn: MotionValue<number>;
  cargo?: string;
  says: string;
  arriveIn: number;
}) {
  const at = (t: number, a: number, ground: boolean) => {
    const p = alongPath(path, t);
    return project(p.x, p.y, ground ? p.ground : p.z + 1, a);
  };
  const x = useTransform([progress, turn], ([t, a]: number[]) => at(t, a, false).x);
  const y = useTransform([progress, turn], ([t, a]: number[]) => at(t, a, false).y);
  const sx = useTransform([progress, turn], ([t, a]: number[]) => at(t, a, true).x);
  const sy = useTransform([progress, turn], ([t, a]: number[]) => at(t, a, true).y);

  return (
    <>
      <m.div className="pointer-events-none absolute left-0 top-0" style={{ x: sx, y: sy }}>
        <span className="block h-2 w-9 -translate-x-1/2 -translate-y-1/2 rounded-[50%] bg-ink/20" />
      </m.div>
      <m.div className="pointer-events-none absolute left-0 top-0" style={{ x, y }}>
        <div className="flex -translate-x-1/2 -translate-y-full flex-col items-center">
          <m.span
            key={says}
            className="relative mb-1.5 whitespace-nowrap rounded-md border-[1.5px] border-ink bg-paper px-2 py-0.5 font-mono text-[11px]"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: arriveIn, duration: 0.25 }}
          >
            {says}
            <span aria-hidden className="absolute -bottom-[6px] left-1/2 size-2.5 -translate-x-1/2 rotate-45 border-b-[1.5px] border-r-[1.5px] border-ink bg-paper" />
          </m.span>
          {cargo && (
            <span className="mb-0.5 whitespace-nowrap rounded-sm border-[1.5px] border-ink bg-warning px-1.5 font-mono text-[10px] font-bold text-ink">
              {cargo}
            </span>
          )}
          <CourierCube />
        </div>
      </m.div>
    </>
  );
}

// ---- The stage ------------------------------------------------------------------------------------------

// `walkIn`: the map has just appeared (after the laptop close-up), so the courier walks its first move
// instead of starting where it ends.
export function TripStage({ move, walkIn = false }: { move: TripMoveId; walkIn?: boolean }) {
  const lens = useLens();
  const reduced = useReducedMotion();
  const { ref, width, measured } = useElementWidth<HTMLDivElement>(EXTENT.width);
  const { turn, handlers } = useTurntable({ limit: 25 });
  const rotateZ = useTransform(turn, (t) => ISO_TILT.z + t);
  const scale = Math.min(MAX_SCALE, width / EXTENT.width);

  const here = TRIP_MOVES[move];
  const spotlit = here.focus !== "all";
  const lit = (id: TripStationId) => here.focus === "all" || here.focus.includes(id);
  const open = hasHappened(move, "connect");

  // The courier walks only when the trip moves one step forward; any other jump puts it straight in place.
  const [last, setLast] = useState(move);
  const [walking, setWalking] = useState(walkIn && here.path.length > 1);
  if (last !== move) {
    setLast(move);
    setWalking(moveIndex(move) === moveIndex(last) + 1 && here.path.length > 1);
  }
  const duration = walking && !reduced ? (here.path.length - 1) * LEG : 0;
  const progress = useMotionValue(1);
  useLayoutEffect(() => {
    if (duration === 0) {
      progress.set(1);
      return;
    }
    progress.set(0);
    const run = animate(progress, 1, { duration, ease: "linear" });
    return () => run.stop();
  }, [move, duration, progress]);

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={ref}
        role="img"
        aria-label={describeMove(move)}
        className={`relative touch-pan-y overflow-hidden rounded-md transition-opacity duration-200 ${measured ? "" : "opacity-0"}`} // sideways drags turn the map; vertical ones scroll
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
            <div className="absolute" style={{ inset: TRAY.inset, transform: `translateZ(${TRAY.z}px)`, transformStyle: "preserve-3d" }}>
              <Slab tint />
              <div className="absolute" style={{ inset: -TRAY.inset }}>
                <Wires open={open} />
              </div>
            </div>

            {TRIP_STATION_IDS.map((id) => {
              const s = TRIP_STATIONS[id];
              return (
                <Station key={id} s={s} lit={lit(id)} spotlit={spotlit}>
                  {id === "computer" && <ComputerArt typed={hasHappened(move, "type")} locked={open} received={move === "check"} />}
                  {id === "dns" && <DnsArt lens={lens} found={hasHappened(move, "dns")} />}
                  {id === "server" && <ServerArt lens={lens} busy={move === "request" || move === "response"} />}
                  {s.round && <RouterArt />}
                </Station>
              );
            })}
          </m.div>

          {TRIP_LABELS.map((label) => (
            <Callout key={label.at} label={label} lens={lens} turn={turn} dim={!lit(label.at)} />
          ))}
          <AnimatePresence>{open && <LineLock key="lock" turn={turn} />}</AnimatePresence>
          <Courier
            key={move}
            path={here.path}
            progress={progress}
            turn={turn}
            cargo={here.cargo?.[lens]}
            says={here.says[lens]}
            arriveIn={duration}
          />
        </div>
      </div>
    </MotionConfig>
  );
}

// The figure's stage. It opens on a close-up: the laptop, where the address is typed. Once Enter is
// pressed, it pulls back to the map and the trip begins. Once the page has arrived, the next figure takes
// over: the browser builds what the courier brought home.
const AT_THE_LAPTOP: TripMoveId[] = ["what", "type"];

export function TripBench() {
  const move = trip.steps[useBench((s) => s.buildStep)].move;
  const atLaptop = AT_THE_LAPTOP.includes(move);
  // Did we just come from the laptop? Then the courier walks out onto the map.
  const [last, setLast] = useState(move);
  const [fromLaptop, setFromLaptop] = useState(false);
  const [forward, setForward] = useState(false);
  if (last !== move) {
    const oneOn = moveIndex(move) === moveIndex(last) + 1;
    setLast(move);
    setForward(oneOn);
    setFromLaptop(AT_THE_LAPTOP.includes(last) && oneOn);
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="w-full">
        <AnimatePresence mode="wait" initial={false}>
          <m.div
            key={atLaptop ? "laptop" : "map"}
            initial={{ opacity: 0, scale: atLaptop ? 0.96 : 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: atLaptop ? 0.8 : 1.04 }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
          >
            {atLaptop ? <LaptopScene key={move} move={move} /> : <TripStage move={move} walkIn={fromLaptop} />}
          </m.div>
        </AnimatePresence>
      </div>
      {/* The clock counts in step with the courier: only when it walks, and after the scene change if the
          map has just appeared. */}
      <TripClock move={move} walk={forward ? walkSeconds(move, LEG) : 0} delay={fromLaptop ? 0.35 : 0} />
      {move === "check" && (
        <Link href="/fig/browser" className={pill("on", "hover:border-cobalt hover:bg-cobalt")}>
          The page has arrived. Fig. 01 builds it ▸
        </Link>
      )}
    </div>
  );
}
