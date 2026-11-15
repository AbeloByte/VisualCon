import type { Lensed } from "@/content/types";
import { standOf, topOf, type Corner, type Stop } from "./trip";

// Fig. 00, deep view of "Ask DNS": what the one hop to "DNS" on the map really is. Your browser asks a
// resolver; the resolver asks down a chain (a root server, the .dev servers, the site's own name server)
// and comes back to itself after each answer; then it hands you the number and remembers it.
// Same floor and camera as the trip map: +x runs up-right on screen, +y down-right.

export const DNS_PART_IDS = ["resolver", "root", "tld", "ns"] as const;
export type DnsPartId = (typeof DNS_PART_IDS)[number];

export type DnsPart = {
  id: DnsPartId;
  x: number; // centre, floor px
  y: number;
  width: number;
  height: number;
  tall: number;
  name: Lensed; // its callout
  corner: Corner; // where the callout's leader line leaves it
  side: "left" | "right";
  knows?: Lensed; // written on a server's top: the one thing it can tell you
};

export const DNS_PARTS: Record<DnsPartId, DnsPart> = {
  resolver: { id: "resolver", x: 10, y: 64, width: 104, height: 66, tall: 20, name: { code: "Resolver", vibe: "Clerk" }, corner: "bottom", side: "right" },
  root: {
    id: "root", x: 75, y: -95, width: 76, height: 56, tall: 36, corner: "top", side: "left",
    name: { code: "Root server", vibe: "Main index" },
    knows: { code: "knows who runs .dev", vibe: "knows every shelf" },
  },
  tld: {
    id: "tld", x: 130, y: -5, width: 76, height: 56, tall: 36, corner: "top", side: "right",
    name: { code: ".dev servers", vibe: ".dev shelf" },
    knows: { code: "knows every .dev site", vibe: "knows every .dev desk" },
  },
  ns: {
    id: "ns", x: 185, y: 85, width: 76, height: 56, tall: 36, corner: "right", side: "right",
    name: { code: "Name server", vibe: "Their desk" },
    knows: { code: "knows the number", vibe: "knows the street" },
  },
};

// One stop of the walk: where the courier is, what it says there, what it's carrying, and how long it
// stays before moving on (seconds), so there's time to read.
export type DnsBeat = { at: "computer" | DnsPartId; says: Lensed; cargo?: Lensed; dwell: number };

const TO_DEV: Lensed = { code: "→ .dev servers", vibe: "→ .dev shelf" };
const TO_NS: Lensed = { code: "→ name server", vibe: "→ their desk" };
const ANSWER: Lensed = { code: "203.0.113.7", vibe: "12 Plan St." };

export const DNS_BEATS: DnsBeat[] = [
  { at: "computer", says: { code: "where is visualcon.dev?", vibe: "where's VisualCon?" }, dwell: 0.9 },
  { at: "resolver", says: { code: "not in my notes. I'll ask.", vibe: "not in my notes. I'll ask." }, dwell: 1.2 },
  { at: "root", says: { code: "root: “ask the .dev servers”", vibe: "main index: “try the .dev shelf”" }, cargo: TO_DEV, dwell: 1.5 },
  { at: "resolver", says: { code: "next: the .dev servers", vibe: "next: the .dev shelf" }, cargo: TO_DEV, dwell: 0.4 },
  { at: "tld", says: { code: ".dev: “ask its name server”", vibe: ".dev shelf: “ask their desk”" }, cargo: TO_NS, dwell: 1.5 },
  { at: "resolver", says: { code: "next: the name server", vibe: "next: their desk" }, cargo: TO_NS, dwell: 0.4 },
  { at: "ns", says: { code: "name server: “203.0.113.7”", vibe: "their desk: “12 Plan St.”" }, cargo: ANSWER, dwell: 1.5 },
  { at: "resolver", says: { code: "noted. good for 1 hour.", vibe: "noted. good for an hour." }, cargo: ANSWER, dwell: 1.3 },
  { at: "computer", says: { code: "got it: 203.0.113.7!", vibe: "got it: 12 Plan St.!" }, cargo: ANSWER, dwell: 0 },
];

export const DNS_LEG = 0.6; // seconds per leg of the walk

// Where the courier stands at a stop: beside the laptop, or on top of a part.
export function dnsStop(at: DnsBeat["at"]): Stop {
  if (at === "computer") return { ...standOf("computer"), z: topOf("computer") };
  const p = DNS_PARTS[at];
  return { x: p.x, y: p.y, z: p.tall };
}

// The written record under the scene. A line lights up once the courier has reached stop `from`.
export const DNS_LOG: { from: number; text: Lensed }[] = [
  { from: 1, text: { code: "Your browser asks a resolver: where is visualcon.dev?", vibe: "Your builder asks the clerk: where's VisualCon?" } },
  { from: 2, text: { code: "The resolver asks a root server. Answer: ask the .dev servers.", vibe: "The clerk checks the main index. Answer: try the .dev shelf." } },
  { from: 4, text: { code: "It asks a .dev server. Answer: ask visualcon.dev's name server.", vibe: "The .dev shelf says: ask VisualCon's own desk." } },
  { from: 6, text: { code: "It asks that name server. Answer: 203.0.113.7.", vibe: "Their desk answers: 12 Plan St." } },
  { from: 8, text: { code: "The resolver hands you the number, and remembers it for an hour (the TTL).", vibe: "The clerk hands over the street, and keeps a note of it for an hour." } },
];

export const DNS_REMEMBERED_FROM = 7; // the stop at which the resolver writes the answer in its notes
