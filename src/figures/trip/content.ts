import type { BuildStep, Figure, Lensed } from "@/content/types";
import { tripDeeper } from "./deeper";
import type { TripMoveId } from "./trip";

// Fig. 00: how a page reaches you, before the browser builds it (that's Fig. 01). Each step is one move
// of the courier on the trip map.
export type TripStep = BuildStep & { move: TripMoveId };

function step(id: TripMoveId, label: string, status: string, tone: BuildStep["tone"], courier: string, hops: number, caption: Lensed): TripStep {
  return {
    id,
    move: id,
    label,
    status,
    tone,
    caption,
    readout: [
      { label: "Courier", value: courier },
      { label: "Hops", value: String(hops) },
    ],
  };
}

export const trip: Figure<TripStep> = {
  id: "trip",
  number: "00",
  title: "The Trip",
  subtitle: "how a page reaches you",
  hook: {
    code: "one address out, one page back",
    vibe: "one address out, the plans back",
  },
  openOnStep: "what",
  steps: [
    step("what", "Start", "IDLE", "idle", "HOME", 0, {
      code: "Your computer here, the website's server across the internet. The page you want lives over there. Type an address to fetch it.",
      vibe: "Your builder here, the architect's office across town. The plans you want are over there. Give an address to fetch them.",
    }),
    step("type", "Type URL", "RESOLVING", "transit", "HOME", 0, {
      code: "URL typed: visualcon.dev. But computers find each other by number, not by name. First, find the number.",
      vibe: "Address given: VisualCon. But the builder can't drive to a name. First, find the street.",
    }),
    step("dns", "Ask DNS", "DNS OK", "transit", "DNS", 0, {
      code: "DNS, the internet's phone book, turns the name into a number: visualcon.dev is 203.0.113.7. The browser remembers it for next time.",
      vibe: "The directory turns the name into a street: VisualCon is at 12 Plan St. The builder writes it down for next time.",
    }),
    step("connect", "Connect", "LOCKED", "transit", "HOME", 0, {
      code: "The browser opens a line to the server and locks it: the S in https, the padlock by the address. Nobody in between can read it.",
      vibe: "The builder rings the office and switches to a private line, so nobody listening in can hear the order.",
    }),
    step("request", "Send GET", "GET /", "transit", "SERVER", 4, {
      code: "Request sent: GET /fig/browser, \"please send this page\". It travels in small packets, hopping router to router.",
      vibe: "Order placed: \"the plans, please\". It goes in small envelopes, passed sorting office to sorting office.",
    }),
    step("response", "Get reply", "200 OK", "ok", "HOME", 8, {
      code: "The server answers 200 OK, \"here it is\", and the page comes back the same way. Had the page not existed: 404 Not Found.",
      vibe: "The office sends the plans back by courier, with a note: \"OK, here they are\". No such plans? The note says \"not found\".",
    }),
    step("check", "Arrived", "200 OK", "ok", "HOME", 8, {
      code: "Home with the reply: HTML, plain text that describes the page. Not a picture yet. Turning it into one is the browser's job: Fig. 01.",
      vibe: "Home with the plans: instructions for a house, not the house. Building it is the builder's job: Fig. 01.",
    }),
  ],
  concept: {
    code: "Before a browser can show a page, it has to **fetch** it. **DNS** turns the name into a number, the browser opens a locked **connection** to that server, sends a **request** (GET), and gets a **response**: 200 OK and the page as **HTML**. Every image, stylesheet and script on the page makes the same trip.",
    vibe: "Before the builder can build, they need the **plans**. The **directory** turns the name into a street, the builder rings the office on a **private line**, places the **order**, and the plans come back with a note: **OK**. Every extra sheet (paint list, window drawings) is another trip.",
  },
  tryIt: {
    title: "Try an address",
    code: "visualcon.dev/fig/browser",
  },
  deeper: tripDeeper,
  deepView: {
    only: true,
    steps: ["dns", "connect"],
    hint: "Open this step up: see what really happens inside it",
    elsewhere: "No deep view for this step yet. Try it on Ask DNS or Connect.",
  },
};
