"use client";

import { useLayoutEffect, useState } from "react";
import Link from "next/link";
import { animate, AnimatePresence, m, MotionConfig, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "motion/react";
import { Cube, FACES } from "@/components/illustrations/kit";
import { Eyes } from "@/components/illustrations/Mascot";
import { Box, Screws, Veil } from "@/components/stage/Box";
import { ISO_TILT, project } from "@/components/stage/iso";
import { useElementWidth } from "@/components/stage/useElementWidth";
import { useTurntable } from "@/components/stage/useTurntable";
import type { Lens } from "@/content/types";
import { pill } from "@/components/ui/pill";
import { useBench } from "@/store/BenchProvider";
import { useLens } from "@/store/settings";
import { trip } from "./content";
import { ConnectDeepScene } from "./ConnectDeepScene";
import { DnsDeepScene } from "./DnsDeepScene";
import { LaptopScene } from "./LaptopScene";
import { TripClock, walkSeconds } from "./TripClock";
import {
  alongStops, cornerOf, describeMove, DNS_WIRE, hasHappened, moveIndex, ROAD, TRIP_FLOOR, TRIP_LABELS, TRIP_MOVES,
  stopOf, TRIP_STATION_IDS, TRIP_STATIONS, topOf, type Stop, type TripMoveId, type TripStation, type TripStationId,
} from "./trip";

// Fig. 00: the trip. The map sits on a tray; the cube courier walks the route each move is about,
// carrying the request out and the page back. Parts the current move isn't about step back.

export const TRAY = { inset: -18, depth: 8 }; // the tray's top is the floor the parts stand on
export const LEG = 0.6; // seconds the courier takes per leg of a walk
// The drawing's reach from the stage centre (map, callouts, the courier and its bubble over the server).
export const EXTENT = { width: 720, top: 230, height: 400 };
export const MAX_SCALE = 1.25; // on a wide stage the map grows, so its small print stays readable
// The frame's height in CSS, matching the scale below, so the page lays it out right before any script runs.
// 100cqw is the frame's width: the stage area is a size container (see Workbench).
export const tripFrameHeight = `min(${EXTENT.height * MAX_SCALE}px, calc(100cqw * ${EXTENT.height / EXTENT.width}))`;

// Placed on the floor by its centre. Children are drawn in the station's own px, top-left origin.
export function placed(s: Pick<TripStation, "x" | "y" | "width" | "height">) {
  return { left: TRIP_FLOOR.width / 2 + s.x - s.width / 2, top: TRIP_FLOOR.height / 2 + s.y - s.height / 2, width: s.width, height: s.height };
}

// A point on the floor (or above it), as screen motion values that follow the turntable.
function useProjected(turn: MotionValue<number>, x: number, y: number, z: number) {
  return { x: useTransform(turn, (t) => project(x, y, z, t).x), y: useTransform(turn, (t) => project(x, y, z, t).y) };
}

// ---- Station art -----------------------------------------------------------------------------------------

// The browser on the little laptop's screen.
function ScreenArt({ typed, locked, received }: { typed: boolean; locked: boolean; received: boolean }) {
  return (
    <div className="absolute inset-1 flex flex-col overflow-hidden rounded-sm border border-ink bg-paper">
      <div className="flex items-center gap-1 border-b border-ink px-1.5 py-1">
        {[0, 1, 2].map((k) => (
          <span key={k} className="size-1.5 rounded-full bg-ink/30" />
        ))}
        <span className="ml-1 flex h-3.5 min-w-0 flex-1 items-center gap-0.5 rounded-full border border-ink px-1.5 font-mono text-[7px]">
          {locked && <Padlock size={7} />}
          {typed ? <span className="truncate font-bold">visualcon.dev</span> : <span className="h-2 w-px bg-ink" />}
        </span>
      </div>
      <div className="grid flex-1 place-items-center font-mono text-[8px] uppercase tracking-widest text-ink-muted">
        {received ? <span className="rounded-sm bg-warning/30 px-1 font-bold text-ink">HTML</span> : typed ? "loading…" : "new tab"}
      </div>
    </div>
  );
}

// Your computer: a laptop on a desk, the same one as in the opening close-up. The courier stands beside it.
const LAPTOP = { left: 6, top: 6, width: 104, depth: 46, thick: 4, lid: 70, lean: -78 };

export function Computer({ dim, active, typed, locked, received }: { dim: boolean; active: boolean; typed: boolean; locked: boolean; received: boolean }) {
  const desk = TRIP_STATIONS.computer.tall;
  return (
    <>
      <Box depth={desk} dim={dim} active={active} front={<span className="absolute inset-x-3 top-1/2 h-px bg-paper/50" />}>
        {/* A mat where the courier stands. */}
        <span className="absolute left-[90px] top-[62px] size-9 rounded-full border border-dashed border-ink/40" />
      </Box>
      <div
        className="absolute"
        style={{ left: LAPTOP.left, top: LAPTOP.top, width: LAPTOP.width, height: LAPTOP.depth, transform: `translateZ(${desk}px)`, transformStyle: "preserve-3d" }}
      >
        <Box depth={LAPTOP.thick} dim={dim} tint>
          <div className="absolute inset-x-2 top-1.5 flex flex-col gap-[3px]">
            {[0, 1, 2].map((r) => (
              <span key={r} className="h-[5px] rounded-[1px] border border-ink/50 bg-paper" />
            ))}
          </div>
          <span className="absolute bottom-1 left-1/2 h-2.5 w-7 -translate-x-1/2 rounded-[2px] border border-ink/50" />
        </Box>
        {/* The lid, standing on the back edge: a dark shell behind, the screen in front. */}
        <div
          className="absolute left-0 w-full"
          style={{
            top: -LAPTOP.lid,
            height: LAPTOP.lid,
            transformOrigin: "50% 100%",
            transform: `translateZ(${LAPTOP.thick}px) rotateX(${LAPTOP.lean}deg)`,
            transformStyle: "preserve-3d",
          }}
        >
          <div className={`absolute inset-0 rounded-[3px] transition-colors duration-300 ${dim ? "bg-tray" : "bg-slab"}`} style={{ transform: "translateZ(-3px)" }} />
          <div className={`absolute inset-0 overflow-hidden rounded-[3px] border-[1.5px] bg-tray transition-colors duration-300 ${dim ? "border-ink/25" : "border-ink"}`}>
            <ScreenArt typed={typed} locked={locked} received={received} />
            <Veil dim={dim} />
          </div>
        </div>
      </div>
    </>
  );
}

// DNS: a card-index cabinet. The open page on top is the list of names; the drawers hold the rest.
function Dns({ dim, active, lens, found }: { dim: boolean; active: boolean; lens: Lens; found: boolean }) {
  const row = lens === "code" ? ["visualcon.dev", "203.0.113.7"] : ["VisualCon", "12 Plan St."];
  return (
    <Box
      depth={TRIP_STATIONS.dns.tall}
      dim={dim}
      active={active}
      front={
        <div className="absolute inset-0 flex gap-1 p-1">
          {["A–H", "I–Q", "R–Z"].map((range) => (
            <span key={range} className="flex flex-1 flex-col items-center justify-center gap-0.5 rounded-[2px] border border-paper/60">
              <span className="font-mono text-[6px] leading-none text-paper">{range}</span>
              <span className="h-[3px] w-4 rounded-full bg-paper/70" />
            </span>
          ))}
        </div>
      }
      side={<Slots count={3} />}
    >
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
    </Box>
  );
}

// The server: a rack tower. Three units on the front, each with vents and status lights that go green
// while it's answering.
export function Server({ dim, active, lens, busy }: { dim: boolean; active: boolean; lens: Lens; busy: boolean }) {
  return (
    <Box
      depth={TRIP_STATIONS.server.tall}
      dim={dim}
      active={active}
      front={
        <div className="absolute inset-0 flex flex-col">
          {[0, 1, 2].map((unit) => (
            <div key={unit} className="flex flex-1 items-center gap-1.5 border-b border-paper/40 px-2 last:border-b-0">
              <span className="flex flex-1 flex-col gap-[2px]">
                <span className="h-px bg-paper/60" />
                <span className="h-px bg-paper/60" />
                <span className="h-px bg-paper/60" />
              </span>
              <Leds busy={busy} dark />
            </div>
          ))}
        </div>
      }
      side={<Slots count={6} />}
    >
      <div className="absolute inset-0 flex flex-col justify-between p-2 font-mono leading-tight">
        <span className="text-[8px] font-bold">{lens === "code" ? "visualcon.dev" : "VisualCon"}</span>
        <span className="text-[7px] text-ink-muted">{lens === "code" ? "203.0.113.7" : "12 Plan St."}</span>
        <Leds busy={busy} />
      </div>
    </Box>
  );
}

// Vent slots on a box's side wall. That wall's x axis runs up it, so the slots are stacked along x.
export function Slots({ count }: { count: number }) {
  return (
    <div className="absolute inset-x-1 inset-y-3 flex justify-evenly">
      {Array.from({ length: count }, (_, k) => (
        <span key={k} className="h-full w-px bg-ink/50" />
      ))}
    </div>
  );
}

export function Leds({ busy, dark = false }: { busy: boolean; dark?: boolean }) {
  return (
    <span className="flex gap-1">
      {[0, 1, 2].map((k) => (
        <span key={k} className={`size-1.5 rounded-full transition-colors duration-300 ${busy ? "bg-terminal" : dark ? "bg-paper/40" : "bg-ink/25"}`} />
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

// A router: a short cylinder, built from stacked discs, with a blue band round it and an antenna at the back.
const ROUTER_RINGS = [0, 3, 6, 9];
const ANTENNA = 20;

export function Router({ dim, active }: { dim: boolean; active: boolean }) {
  const tall = TRIP_STATIONS.r1.tall;
  return (
    <>
      {ROUTER_RINGS.map((z) => (
        <div
          key={z}
          className={`absolute inset-0 rounded-full transition-colors duration-300 ${dim ? "bg-tray" : z === 6 ? "bg-cobalt-bright" : "bg-slab"}`}
          style={{ transform: `translateZ(${z}px)` }}
        />
      ))}
      <div
        className={`absolute inset-0 overflow-hidden rounded-full border-[1.5px] bg-paper transition-colors duration-300 ${
          active ? "border-cobalt-bright outline-2 outline-cobalt-bright" : dim ? "border-ink/25" : "border-ink"
        }`}
        style={{ transform: `translateZ(${tall}px)` }}
      >
        <RouterArt />
        <Veil dim={dim} />
      </div>
      {/* The antenna: a thin plane standing on the top, facing the camera. */}
      <div
        className="absolute left-1/2 top-1.5 -ml-[1.5px] w-[3px] origin-top"
        style={{ height: ANTENNA, transform: `translateZ(${tall + ANTENNA}px) rotateX(-90deg)` }}
      >
        <span className={`absolute inset-x-0 bottom-0 top-1 mx-auto w-[1.5px] transition-colors duration-300 ${dim ? "bg-ink/25" : "bg-ink"}`} />
        <span className={`absolute -left-[1.5px] top-0 size-1.5 rounded-full transition-colors duration-300 ${dim ? "bg-ink/25" : "bg-signal"}`} />
      </div>
    </>
  );
}

function Station({ s, children }: { s: TripStation; children: React.ReactNode }) {
  return (
    <div className="absolute" style={{ ...placed(s), transformStyle: "preserve-3d" }}>
      {children}
    </div>
  );
}

// Each part's shadow on the tray, cast a little to the right: the light comes from the left.
export type Footprint = Pick<TripStation, "x" | "y" | "width" | "height" | "tall" | "round">;
const MAP_PARTS: Footprint[] = TRIP_STATION_IDS.map((id) => TRIP_STATIONS[id]);

export function Shadows({ parts = MAP_PARTS }: { parts?: Footprint[] }) {
  return parts.map((s, i) => {
    return (
      <div
        key={i}
        className={`absolute bg-black/20 ${s.round ? "rounded-full" : "rounded-[3px]"}`}
        style={{ ...placed(s), transform: `translate(${4 + s.tall / 6}px, ${6 + s.tall / 4}px)` }}
      />
    );
  });
}

// The wires painted on the tray. The road through the routers lights up, end to end, once the line is open.
export function Wires({ open, dns = true }: { open: boolean; dns?: boolean }) {
  const { width: w, height: h } = TRIP_FLOOR;
  const pts = (ids: TripStationId[]) => ids.map((id) => `${TRIP_STATIONS[id].x},${TRIP_STATIONS[id].y}`).join(" ");
  return (
    <svg viewBox={`${-w / 2} ${-h / 2} ${w} ${h}`} className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
      {dns && <polyline points={pts(DNS_WIRE)} fill="none" className="stroke-ink-muted" strokeWidth="1.5" strokeDasharray="4 3" />}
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

// A name on a leader line, pinned to a point on the model and reading away from it.
export function Pin({ x, y, z, side, text, turn, dim = false }: { x: number; y: number; z: number; side: "left" | "right"; text: string; turn: MotionValue<number>; dim?: boolean }) {
  const pos = useProjected(turn, x, y, z);
  const left = side === "left";
  return (
    <m.div className="pointer-events-none absolute left-0 top-0" style={pos}>
      <div className={`flex -translate-y-1/2 items-center transition-opacity duration-300 ${left ? "-translate-x-full flex-row-reverse" : ""} ${dim ? "opacity-40" : ""}`}>
        <span className="block h-[1.5px] w-7 bg-ink" />
        <span className="whitespace-nowrap rounded-full border-[1.5px] border-ink bg-paper px-2 py-0.5 font-mono text-[10px] uppercase">{text}</span>
      </div>
    </m.div>
  );
}

// A part's name, from one of its corners. The server's sits on its top.
export function Callout({ label, lens, turn, dim }: { label: (typeof TRIP_LABELS)[number]; lens: Lens; turn: MotionValue<number>; dim: boolean }) {
  const at = cornerOf(TRIP_STATIONS[label.at], label.corner);
  return <Pin x={at.x} y={at.y} z={topOf(label.at)} side={label.side} text={label.name[lens]} turn={turn} dim={dim} />;
}

// The lock on the open line, floating over the middle router.
export function LineLock({ turn, delay = 0.7 }: { turn: MotionValue<number>; delay?: number }) {
  const r = TRIP_STATIONS.r2;
  const pos = useProjected(turn, r.x, r.y, 46);
  return (
    <m.div className="pointer-events-none absolute left-0 top-0" style={pos}>
      <m.span
        className="grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[1.5px] border-cobalt-bright bg-paper text-cobalt-bright"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0, opacity: 0 }}
        transition={{ delay, type: "spring", bounce: 0.4, duration: 0.5 }}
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

// The courier walks its stops as `progress` runs 0 → 1. Keyed by move, so each move gets its own path.
// Its shadow stays on the ground while it hops; what it carries rides on its head; it speaks on arrival.
export function Courier({
  stops, progress, turn, cargo, says, arriveIn,
}: {
  stops: Stop[];
  progress: MotionValue<number>;
  turn: MotionValue<number>;
  cargo?: string;
  says: string;
  arriveIn: number;
}) {
  const at = (t: number, a: number, ground: boolean) => {
    const p = alongStops(stops, t);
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
            <div className="absolute" style={{ inset: TRAY.inset, transform: `translateZ(${-TRAY.depth}px)`, transformStyle: "preserve-3d" }}>
              <Box depth={TRAY.depth} tint rounded="rounded-md" front={<span className="absolute inset-x-6 top-1/2 h-px bg-paper/40" />}>
                <Screws />
                <div className="absolute" style={{ inset: -TRAY.inset - 1.5 }}>
                  <Shadows />
                  <Wires open={open} />
                </div>
              </Box>
            </div>

            {TRIP_STATION_IDS.map((id) => {
              const s = TRIP_STATIONS[id];
              const dim = !lit(id);
              const active = !dim && spotlit;
              return (
                <Station key={id} s={s}>
                  {id === "computer" && <Computer dim={dim} active={active} typed={hasHappened(move, "type")} locked={open} received={move === "check"} />}
                  {id === "dns" && <Dns dim={dim} active={active} lens={lens} found={hasHappened(move, "dns")} />}
                  {id === "server" && <Server dim={dim} active={active} lens={lens} busy={move === "request" || move === "response"} />}
                  {s.round && <Router dim={dim} active={active} />}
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
            stops={here.path.map(stopOf)}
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
  // Deep view opens the step up, on the steps that have one.
  const deepOn = useBench((s) => s.deep);
  const deep = !deepOn ? null : move === "dns" ? "dns" : move === "connect" ? "connect" : null;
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
            key={atLaptop ? "laptop" : deep ? `deep-${deep}` : "map"}
            initial={{ opacity: 0, scale: atLaptop ? 0.96 : 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: atLaptop ? 0.8 : 1.04 }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
          >
            {atLaptop ? <LaptopScene key={move} move={move} /> : deep === "dns" ? <DnsDeepScene /> : deep === "connect" ? <ConnectDeepScene /> : <TripStage move={move} walkIn={fromLaptop} />}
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
