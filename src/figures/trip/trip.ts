import type { Lensed } from "@/content/types";

// Fig. 00, the trip. A small map on one floor: your computer, DNS, three routers standing in
// for the internet, and the server. The cube mascot is the courier: it carries your request out and the
// page back. Coordinates are floor px from the floor's centre, before the isometric tilt: +x runs up and to
// the right on screen, +y down and to the right. So the path runs from the bottom left (you) to the top
// right (far away), and DNS sits behind it, off to the side.

export const TRIP_FLOOR = { width: 560, height: 280 };

export const TRIP_STATION_IDS = ["computer", "dns", "r1", "r2", "r3", "server"] as const;
export type TripStationId = (typeof TRIP_STATION_IDS)[number];

export type TripStation = {
  id: TripStationId;
  x: number; // centre
  y: number;
  width: number;
  height: number;
  tall: number; // how high it stands off the floor; the courier stands on top
  round?: boolean; // a router: a short cylinder instead of a box
  stand?: { x: number; y: number }; // where the courier stands, from the centre (default: the centre)
};

export const TRIP_STATIONS: Record<TripStationId, TripStation> = {
  computer: { id: "computer", x: -200, y: 18, width: 136, height: 100, tall: 6, stand: { x: 40, y: 30 } }, // a desk: the courier stands beside the laptop
  dns: { id: "dns", x: -20, y: -98, width: 116, height: 70, tall: 24 },
  r1: { id: "r1", x: -70, y: 72, width: 44, height: 44, tall: 12, round: true },
  r2: { id: "r2", x: 22, y: -8, width: 44, height: 44, tall: 12, round: true },
  r3: { id: "r3", x: 112, y: 64, width: 44, height: 44, tall: 12, round: true },
  server: { id: "server", x: 215, y: 0, width: 92, height: 92, tall: 54 },
};

// Height of a station's top face above the floor, where the courier stands on it.
export const topOf = (id: TripStationId) => TRIP_STATIONS[id].tall;

// Where the courier stands at a station, in floor px.
export function standOf(id: TripStationId) {
  const s = TRIP_STATIONS[id];
  return { x: s.x + (s.stand?.x ?? 0), y: s.y + (s.stand?.y ?? 0) };
}

// Each part's callout: a leader line out from one corner, then the name, reading away from the map so it
// never sits under the courier. The routers share one: together they're "the internet".
// Corners as seen under the usual camera: "left" is the corner furthest left on screen, and so on.
export type Corner = "left" | "top" | "right" | "bottom";
export const TRIP_LABELS: { at: TripStationId; corner: Corner; side: "left" | "right"; name: Lensed }[] = [
  { at: "computer", corner: "left", side: "left", name: { code: "Your browser", vibe: "Your builder" } },
  { at: "dns", corner: "top", side: "left", name: { code: "DNS", vibe: "Directory" } },
  { at: "r1", corner: "bottom", side: "right", name: { code: "Internet · routers", vibe: "Sorting offices" } },
  { at: "server", corner: "right", side: "right", name: { code: "Server", vibe: "Architect's office" } },
];

// A corner of a part's footprint, in floor px. A disc's corners sit on its rim.
export function cornerOf(s: Pick<TripStation, "x" | "y" | "width" | "height" | "round">, corner: Corner) {
  const [hw, hh] = s.round ? [s.width / 2 / Math.SQRT2, s.height / 2 / Math.SQRT2] : [s.width / 2, s.height / 2];
  const d = { left: [-hw, -hh], top: [hw, -hh], right: [hw, hh], bottom: [-hw, hh] }[corner];
  return { x: s.x + d[0], y: s.y + d[1] };
}

// The wires painted on the floor: the line to DNS, and the road through the routers to the server.
export const DNS_WIRE: TripStationId[] = ["computer", "dns"];
export const ROAD: TripStationId[] = ["computer", "r1", "r2", "r3", "server"];

export const MOVE_IDS = ["what", "type", "dns", "connect", "request", "response", "check"] as const;
export type TripMoveId = (typeof MOVE_IDS)[number];

export type TripMove = {
  id: TripMoveId;
  path: TripStationId[]; // where the courier walks on this move; it ends on the last stop
  focus: TripStationId[] | "all"; // parts the move is about; the rest dims
  cargo?: Lensed; // what the courier carries, on a yellow tag (data in transit)
  says: Lensed; // the courier's speech bubble once it arrives
};

const ROUTERS: TripStationId[] = ["r1", "r2", "r3"];

export const TRIP_MOVES: Record<TripMoveId, TripMove> = {
  what: {
    id: "what",
    path: ["computer"],
    focus: "all",
    says: { code: "let's fetch a page!", vibe: "let's build a house!" },
  },
  type: {
    id: "type",
    path: ["computer"],
    focus: ["computer"],
    says: { code: "where is visualcon.dev?", vibe: "where's VisualCon?" },
  },
  dns: {
    id: "dns",
    path: ["computer", "dns"],
    focus: ["computer", "dns"],
    says: { code: "got it: 203.0.113.7!", vibe: "got it: 12 Plan St.!" },
  },
  connect: {
    id: "connect",
    path: ["dns", "computer"],
    focus: ["computer", ...ROUTERS, "server"],
    says: { code: "line open, and locked", vibe: "private line, ringing" },
  },
  request: {
    id: "request",
    path: ["computer", "r1", "r2", "r3", "server"],
    focus: [...ROUTERS, "server"],
    cargo: { code: "GET /fig/browser", vibe: "order: plans" },
    says: { code: "this page, please!", vibe: "the plans, please!" },
  },
  response: {
    id: "response",
    path: ["server", "r3", "r2", "r1", "computer"],
    focus: [...ROUTERS, "computer"],
    cargo: { code: "200 OK · HTML", vibe: "OK · the plans" },
    says: { code: "special delivery!", vibe: "plans delivered!" },
  },
  check: {
    id: "check",
    path: ["computer"],
    focus: ["computer"],
    cargo: { code: "200 OK · HTML", vibe: "OK · the plans" },
    says: { code: "what's inside?", vibe: "what's in the box?" },
  },
};

// How far into the trip a move is, for things that stay changed once they've happened (the typed address,
// the open line).
export const moveIndex = (id: TripMoveId) => MOVE_IDS.indexOf(id);
export const hasHappened = (now: TripMoveId, move: TripMoveId) => moveIndex(now) >= moveIndex(move);

export type TripPoint = { x: number; y: number; z: number; ground: number }; // ground: height without the hop, for the shadow

// Where the courier is, `t` (0 to 1) of the way along a path. Each leg takes the same time, and the courier
// hops on every leg, so it reads as one hop per router.
export const HOP = 34;
export type Stop = { x: number; y: number; z: number }; // a place the courier stands

export const stopOf = (id: TripStationId): Stop => ({ ...standOf(id), z: topOf(id) });

export function alongStops(stops: Stop[], t: number): TripPoint {
  if (stops.length === 1) return { ...stops[0], ground: stops[0].z };
  const legs = stops.length - 1;
  const clamped = Math.min(1, Math.max(0, t));
  const leg = Math.min(legs - 1, Math.floor(clamped * legs));
  const u = clamped * legs - leg;
  const [a, b] = [stops[leg], stops[leg + 1]];
  const ground = a.z + (b.z - a.z) * u;
  return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, z: ground + Math.sin(Math.PI * u) * HOP, ground };
}

export const alongPath = (path: TripStationId[], t: number) => alongStops(path.map(stopOf), t);

export function describeMove(id: TripMoveId) {
  const lines: Record<TripMoveId, string> = {
    what: "The trip map: your computer, DNS, three routers and the server. The courier waits at your computer.",
    type: "An address is typed into the browser: visualcon.dev/fig/browser.",
    dns: "The courier asks DNS for visualcon.dev and gets back 203.0.113.7.",
    connect: "A locked line opens from your computer through the routers to the server.",
    request: "The courier carries GET /fig/browser across three routers to the server.",
    response: "The courier carries 200 OK with the HTML back across the routers to your computer.",
    check: "The courier is home, holding the unopened answer.",
  };
  return lines[id];
}

// ---- Your turn: try an address ------------------------------------------------------------------------

// The tiny internet the sandbox knows: which names DNS can find, and which pages each server has.
const SITES: Record<string, { ip: string; pages: string[] }> = {
  "visualcon.dev": { ip: "203.0.113.7", pages: ["/", "/intro", "/fig/trip", "/fig/browser", "/fig/dom", "/fig/box-model", "/fig/event-loop"] },
  "example.com": { ip: "198.51.100.4", pages: ["/"] },
};

export type Visit =
  | { ok: false; stop: "address"; reason: string } // not an address at all
  | { ok: false; stop: "dns"; host: string } // DNS has no number for that name
  | { ok: false; stop: "server"; host: string; ip: string; path: string } // the server has no such page: 404
  | { ok: true; host: string; ip: string; path: string }; // 200 OK

// Where a trip to `address` ends: what DNS says, then what the server says.
export function visit(address: string): Visit {
  const text = address.trim().replace(/^https?:\/\//, "");
  const match = /^([a-z0-9-]+(?:\.[a-z0-9-]+)+)(\/[^\s]*)?$/i.exec(text);
  if (!match) return { ok: false, stop: "address", reason: "That isn't an address. Try a name with a dot, like visualcon.dev." };
  const host = match[1].toLowerCase();
  const path = (match[2] ?? "/").replace(/(.)\/$/, "$1");
  const site = SITES[host];
  if (!site) return { ok: false, stop: "dns", host };
  if (!site.pages.includes(path)) return { ok: false, stop: "server", host, ip: site.ip, path };
  return { ok: true, host, ip: site.ip, path };
}

// ---- The trip clock --------------------------------------------------------------------------------------

// Rough times for a nearby server: what each part of the trip adds to the wait. The build that follows
// (Fig. 01: DOM, style, layout, paint) is shown beside it for scale, so the learner sees where the time goes.
export type ClockPart = { id: string; ms: number; doneBy: TripMoveId; name: Lensed };

export const CLOCK_PARTS: ClockPart[] = [
  { id: "dns", ms: 20, doneBy: "dns", name: { code: "DNS", vibe: "Directory" } },
  { id: "connect", ms: 60, doneBy: "connect", name: { code: "Connect", vibe: "Ring" } },
  { id: "request", ms: 40, doneBy: "request", name: { code: "GET →", vibe: "Order →" } },
  { id: "response", ms: 40, doneBy: "response", name: { code: "← 200 OK", vibe: "← Plans" } },
];
export const BUILD_MS = 30;

export const TRIP_MS = CLOCK_PARTS.reduce((n, p) => n + p.ms, 0);

// The clock's reading once a move has run.
export function clockAt(move: TripMoveId) {
  return CLOCK_PARTS.filter((p) => hasHappened(move, p.doneBy)).reduce((n, p) => n + p.ms, 0);
}
