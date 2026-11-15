import type { Lensed } from "@/content/types";
import { ROAD, stopOf, type Stop } from "./trip";

// Fig. 00, deep view of "Connect": what opening the line really takes. Two handshakes, each one round trip
// across the internet. First TCP (SYN, SYN-ACK, ACK) sets up a reliable line. Then TLS locks it: the
// server shows its certificate and the two sides agree on a secret key. Nothing of the page has been asked
// for yet, which is why Connect is the biggest slice of the trip clock.

// One end of a crossing: where the courier is, what it says there, and what it carries when it leaves.
export type ConnectBeat = { at: "computer" | "server"; says: Lensed; cargo?: Lensed; dwell: number };

export const CONNECT_BEATS: ConnectBeat[] = [
  { at: "computer", says: { code: "TCP first: can we talk?", vibe: "first, ring them: hello?" }, cargo: { code: "SYN", vibe: "ring ring" }, dwell: 1.1 },
  { at: "server", says: { code: "server: “yes. can you hear me?”", vibe: "office: “hello! can you hear me?”" }, cargo: { code: "SYN-ACK", vibe: "“hello!”" }, dwell: 1.4 },
  { at: "computer", says: { code: "I can. line open! now lock it.", vibe: "loud and clear! now go private." }, cargo: { code: "ACK + TLS hello", vibe: "“go private?”" }, dwell: 1.4 },
  { at: "server", says: { code: "server: “here's my certificate”", vibe: "office: “here's our ID”" }, cargo: { code: "certificate + key", vibe: "ID + secret code" }, dwell: 1.4 },
  { at: "computer", says: { code: "it's really them. locked!", vibe: "ID checks out. private line!" }, dwell: 0 },
];

// Every crossing hops the whole road, router by router: a "message" is a trip across the internet.
export const CONNECT_HOPS = ROAD.length - 1;
export const CONNECT_LEG = 0.3; // seconds per hop

export const CONNECT_STOPS: Stop[] = CONNECT_BEATS.flatMap((beat, i) => {
  if (i === 0) return [stopOf("computer")];
  const road = beat.at === "server" ? ROAD : [...ROAD].reverse();
  return road.slice(1).map(stopOf);
});

// Which beat a stop of the walk belongs to: the last end of the road reached.
export const connectBeatAt = (stop: number) => Math.floor(stop / CONNECT_HOPS);
// The courier only waits at the two ends, never on a router.
export const connectDwell = (stop: number) => (stop % CONNECT_HOPS === 0 ? CONNECT_BEATS[stop / CONNECT_HOPS].dwell : 0);

export const TCP_OPEN_FROM = 2; // the beat at which the line is open (the SYN-ACK is home)
export const LOCKED_FROM = 4; // the beat at which the line is locked (the certificate is home and checked)
// Round trips finished by a beat: out and back is one.
export const roundTrips = (beat: number) => Math.floor(beat / 2);
export const ROUND_TRIPS = roundTrips(CONNECT_BEATS.length - 1);

// The written record under the scene. A line lights up once the walk has reached beat `from`.
export const CONNECT_LOG: { from: number; text: Lensed }[] = [
  { from: 1, text: { code: "TCP. You send SYN: “can we talk?”", vibe: "You ring the office: “hello?”" } },
  { from: 2, text: { code: "The server answers SYN-ACK: “yes. Can you hear me?” One round trip done.", vibe: "The office picks up: “hello! Can you hear me?” One round trip done." } },
  { from: 3, text: { code: "You send ACK: the line is open. Riding with it, the TLS hello: “let's lock this.”", vibe: "“Loud and clear.” The line is open. In the same breath: “let's go private.”" } },
  { from: 4, text: { code: "The server sends its certificate and its half of a key. Two round trips done.", vibe: "The office shows its ID and its half of a secret code. Two round trips done." } },
  {
    from: 4,
    text: {
      code: "Your browser checks the certificate: right name, signed by an authority it trusts, not expired. Both sides now share a secret key. Locked.",
      vibe: "Your builder checks the ID: right name, issued by someone trusted, still valid. Both now share the code. Private line.",
    },
  },
];
