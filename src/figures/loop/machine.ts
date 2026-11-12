import type { Lensed } from "@/content/types";
import { ISO_TILT, SIN60 } from "@/components/stage/iso";

// Fig. 04's machine, laid out on one floor. Coordinates are floor px from the floor's centre, before the
// isometric tilt: +x runs up and to the right on screen, +y down and to the right.
// The parts form a circuit: stack → Web APIs → queues → loop → back to the stack.

export const FLOOR = { width: 480, height: 340 };

export const STATION_IDS = ["stack", "webapis", "microtasks", "tasks", "loop"] as const;
export type StationId = (typeof STATION_IDS)[number];

type Corner = "left" | "top" | "right" | "bottom";

export type Station = {
  id: StationId;
  x: number; // centre
  y: number;
  width: number;
  height: number;
  round?: boolean; // a disc instead of a plate
  pin: { corner: Corner; side: "left" | "right" }; // where the callout's leader line starts, and which way it reads
  name: Lensed;
};

export const STATIONS: Record<StationId, Station> = {
  stack: {
    id: "stack",
    x: -150, y: -95, width: 140, height: 110,
    pin: { corner: "left", side: "left" },
    name: { code: "Call stack", vibe: "Chef's hands" },
  },
  webapis: {
    id: "webapis",
    x: 130, y: -95, width: 180, height: 110,
    pin: { corner: "right", side: "right" },
    name: { code: "Web APIs", vibe: "Ovens & timers" },
  },
  microtasks: {
    id: "microtasks",
    x: 65, y: 55, width: 310, height: 44,
    pin: { corner: "right", side: "right" },
    name: { code: "Microtask queue", vibe: "Rush rail" },
  },
  tasks: {
    id: "tasks",
    x: 65, y: 120, width: 310, height: 44,
    pin: { corner: "bottom", side: "right" },
    name: { code: "Task queue", vibe: "Ticket rail" },
  },
  loop: {
    id: "loop",
    x: -160, y: 88, width: 116, height: 116, round: true,
    pin: { corner: "left", side: "left" },
    name: { code: "Event loop", vibe: "Expediter" },
  },
};

// A corner of a station's footprint, in floor px. Under the usual camera, "left" is the corner furthest
// left on screen, "top" the one furthest up, and so on. A disc's corners sit on its rim.
export function cornerOf(s: Station, corner: Corner): { x: number; y: number } {
  const [hw, hh] = [s.width / 2, s.height / 2];
  if (s.round) {
    // The rim point that lands furthest out in that screen direction.
    const r = hw / Math.SQRT2;
    const d = { left: [-r, -r], top: [r, -r], right: [r, r], bottom: [-r, r] }[corner];
    return { x: s.x + d[0], y: s.y + d[1] };
  }
  const d = { left: [-hw, -hh], top: [hw, -hh], right: [hw, hh], bottom: [-hw, hh] }[corner];
  return { x: s.x + d[0], y: s.y + d[1] };
}

// Where a floor point at height z lands on screen, from the stage centre, with the floor turned `turn`
// degrees from the usual isometric angle. Same maths as the CSS: rotateZ, then rotateX(60°).
export function project(x: number, y: number, z: number, turn = 0) {
  const angle = ((ISO_TILT.z + turn) * Math.PI) / 180;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  return { x: x * cos - y * sin, y: (x * sin + y * cos) * 0.5 - z * SIN60 };
}

// The wiring painted on the tray: how a job travels between stations. Shown once the bench is exploded.
export type Route = { id: string; from: [number, number]; to: [number, number]; label: Lensed };

export const ROUTES: Route[] = [
  { id: "handoff", from: [-76, -95], to: [36, -95], label: { code: "hand off", vibe: "into the oven" } },
  { id: "ready", from: [190, -36], to: [190, 28], label: { code: "callback ready", vibe: "order's up" } },
  { id: "next", from: [-160, 26], to: [-160, -36], label: { code: "next job", vibe: "next plate" } },
];

// Every job is drawn as the same small tile, wherever it sits, so it can slide between stations.
export const TOKEN = { width: 60, height: 24 };
const TOKEN_RISE = 9; // height of one tile in a pile: its thickness plus a sliver of air
const FRAME_RISE = 30; // stack frames float further apart, so each frame's name shows under the one on top

// A queue's slots, front first (the front is the end nearest the loop). Station px, from its top-left.
export const QUEUE_SLOTS = 4;
const LANE = { arrow: 24, end: 8, gap: 8 };
export function laneSlot(lane: Station, k: number) {
  const width = (lane.width - LANE.arrow - LANE.end - LANE.gap * (QUEUE_SLOTS - 1)) / QUEUE_SLOTS;
  return { left: LANE.arrow + k * (width + LANE.gap), width };
}

// The Web APIs' three bays, in station px. The timer is the first.
const BAYS = { inset: 12, gap: 8, count: 3 };
export function bay(k: number) {
  const s = STATIONS.webapis;
  const width = (s.width - 2 * BAYS.inset - BAYS.gap * (BAYS.count - 1)) / BAYS.count;
  return { left: BAYS.inset + k * (width + BAYS.gap), top: BAYS.inset, width, height: s.height - 2 * BAYS.inset };
}

export type Spot = { station: StationId; x: number; y: number; z: number };

// Where a job sits, as a floor point plus height above its station's face.
export function spotOf(station: StationId, index: number): Spot {
  const s = STATIONS[station];
  const left = s.x - s.width / 2;
  switch (station) {
    case "stack": // a pile: the bottom frame first
      return { station, x: s.x, y: s.y, z: index * FRAME_RISE };
    case "webapis": { // all timers wait in the timer bay, piled
      const b = bay(0);
      return { station, x: left + b.left + b.width / 2, y: s.y, z: index * TOKEN_RISE };
    }
    case "microtasks":
    case "tasks": { // one per slot; any past the last slot pile up on it
      const slot = laneSlot(s, Math.min(index, QUEUE_SLOTS - 1));
      return { station, x: left + slot.left + slot.width / 2, y: s.y, z: Math.max(0, index - QUEUE_SLOTS + 1) * TOKEN_RISE };
    }
    case "loop":
      return { station, x: s.x, y: s.y, z: 0 };
  }
}
