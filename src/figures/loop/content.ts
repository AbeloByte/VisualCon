import type { Figure } from "@/content/types";
import { DEFAULT_PROGRAM, simulate, type Snapshot } from "./sim";

// Each build step is one move of the machine as it runs the Try It program.
export const eventLoop: Figure<Snapshot> = {
  id: "event-loop",
  number: "04",
  title: "The Event Loop",
  subtitle: "one thread, one queue",
  hook: {
    code: "one thread runs your code; the event loop feeds it one job at a time",
    vibe: "one chef, a wall of ovens, and an expediter handing over tickets",
  },
  openOnStep: "idle", // the program plays forward from an empty machine
  steps: simulate(DEFAULT_PROGRAM),
  concept: {
    code: "JavaScript runs on **one thread**: the **call stack** does one thing at a time. Slow work (timers, network, clicks) goes to the browser's **Web APIs**, and when it's done its callback waits in a queue. The **event loop** moves the next callback onto the stack only when the stack is empty, and it always drains the **microtask queue** (promises) before taking one **task** (timers, events).",
    vibe: "There's **one chef**, and the chef cooks one dish at a time. Anything slow goes in the **ovens**. When a dish is ready, its ticket goes on a rail. The **expediter** hands the chef the next ticket only when the chef's hands are free, and always clears the **rush rail** before the regular **ticket rail**.",
  },
  tryIt: {
    title: "Guess the order",
    code: `console.log("A");
setTimeout(() => console.log("B"), 0);
Promise.resolve().then(() => console.log("C"));
console.log("D");`,
  },
};
