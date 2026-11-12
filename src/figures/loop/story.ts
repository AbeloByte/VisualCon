import type { Ask, Lensed, StoryStep } from "@/content/types";
import type { StationId } from "./machine";
import { DEFAULT_PROGRAM, readout, simulate, type Snapshot } from "./sim";

// Fig. 04 told as a lesson. Each step is one short text plus the machine as it should look while the text
// is read: `focus` lights the parts the text talks about, and `spotlight` dims everything else.
// The machine states come from the simulator running the demo program, so the story can't drift from the
// real rules. The script it follows is docs/stories/fig-04-event-loop.md.

export type Beat = Snapshot & StoryStep & { spotlight: boolean };

const run = Object.fromEntries(simulate(DEFAULT_PROGRAM).map((s) => [s.id, s]));

type BeatSpec = {
  id: string;
  part: string;
  title: string;
  short: string; // the step pill's label
  from: Snapshot; // the machine state shown with this text
  focus?: StationId[]; // parts to light; defaults to the snapshot's own
  text: Lensed;
  ask?: Ask;
};

function beat({ id, part, title, short, from, focus, text, ask }: BeatSpec): Beat {
  return { ...from, id, part, label: title, short, caption: text, ask, focus: focus ?? from.focus, note: null, spotlight: true };
}

// The end of the run, tidied up: everything printed and the stack empty again.
const finished = run[`task-2`];
const atRest: Snapshot = {
  ...finished,
  machine: { ...finished.machine, stack: [] },
  readout: readout({ ...finished.machine, stack: [] }),
  cursor: null,
  phase: "end",
};

const PART = { what: "What it is", problem: "The problem", machine: "The machine", meaning: "Why it matters" };

// Nine steps: what it is, the problem it solves, the machine piece by piece with one check, and the
// picture to keep. Kept to the big idea; edge cases stay out.
export const LOOP_STORY: Beat[] = [
  beat({
    id: "what",
    part: PART.what,
    title: "What is the event loop?",
    short: "What is it?",
    from: run.idle,
    focus: ["loop"],
    text: {
      code: `The **event loop** is the part of the browser that decides **what JavaScript runs next**.

JavaScript can only do one thing at a time, so something has to line up the work that's waiting (timers, clicks, replies from a server) and feed it in, one piece at a time. That's the event loop.`,
      vibe: `The **event loop** is the kitchen's **expediter**: the person who decides **what the chef works on next**.

There's only one chef, so someone has to line up the waiting work (oven timers, new orders) and hand it over, one ticket at a time. That's the expediter.`,
    },
  }),

  beat({
    id: "one-thing",
    part: PART.problem,
    title: "One thing at a time",
    short: "One at a time",
    from: run.idle,
    focus: ["stack"],
    text: {
      code: `JavaScript runs everything in one place, the **call stack**, one step after another.

But a page does a lot of **waiting**: for timers, for data, for clicks. If JavaScript stood still for every wait, the page would freeze. It doesn't. Let's run four lines and see why.`,
      vibe: `There's **one chef**, and every dish is made in the chef's hands, one after another.

But a kitchen does a lot of **waiting**: for the oven, for deliveries. If the chef stood still for every wait, nothing would get cooked. Let's take four orders and see why that doesn't happen.`,
    },
  }),

  beat({
    id: "sync",
    part: PART.machine,
    title: "Plain code runs right away",
    short: "Plain code",
    from: run["line-0"],
    focus: ["stack"],
    text: {
      code: `\`console.log("A")\` has nothing to wait for. It goes onto the stack, runs, and comes off. The console shows **A**.`,
      vibe: `Dish A is quick. The chef makes it and sends it straight out: **A** is served.`,
    },
  }),
  beat({
    id: "handoff",
    part: PART.machine,
    title: "Waiting is handed off",
    short: "Hand-off",
    from: run["line-1"],
    focus: ["stack", "webapis"],
    text: {
      code: `\`setTimeout\` means "run this later". Here's the trick: JavaScript **doesn't do the waiting**. It hands the job to the browser's **Web APIs** and moves straight on.

When the timer goes off, B's callback can't jump in while JavaScript is busy. It waits in line, in the **task queue**.`,
      vibe: `Dish B needs the oven. The trick: the chef **doesn't wait for it**. B goes in the oven with a timer, and the chef moves on.

When the oven pings, B can't be pushed into a busy chef's hands. Its ticket waits on the **ticket rail**.`,
    },
  }),
  beat({
    id: "microtask",
    part: PART.machine,
    title: "A second, faster line",
    short: "Microtasks",
    from: run["line-2"],
    focus: ["microtasks", "tasks"],
    text: {
      code: `A promise's \`.then\` callback waits too, but in a different line: the **microtask queue**.

It's for **finishing the job you're already doing**, so it gets served before anything new. B's timer has gone off by now: it's waiting in the task queue.`,
      vibe: `Order C is a follow-up to a dish already under way. Its ticket goes on a different rail: the **rush rail**.

Follow-ups **finish a job in progress**, so they come before anything new. B's oven has pinged: its ticket waits on the regular rail.`,
    },
  }),
  beat({
    id: "loop",
    part: PART.machine,
    title: "Enter the event loop",
    short: "The loop",
    from: run.end,
    focus: ["loop", "stack"],
    text: {
      code: `The last line prints **D**, and the stack is empty at last. B and C are ready, but nothing interrupts your code: they had to wait.

Now the **event loop** steps in. Its one rule: **when the stack is empty, run the next waiting callback.**`,
      vibe: `Dish D goes out, and the chef's hands are free at last. B and C were ready, but nobody interrupts the chef mid-order.

Now the **expediter** steps in. One rule: **when the chef is free, hand over the next ticket.**`,
    },
  }),
  beat({
    id: "check",
    part: PART.machine,
    title: "Check: which comes first?",
    short: "Check",
    from: run.end,
    focus: ["microtasks", "tasks"],
    text: {
      code: `B was queued first, in the task queue. C is in the microtask queue. Which one runs first?`,
      vibe: `B's ticket was on its rail first. C is on the rush rail. Which one goes to the chef first?`,
    },
    ask: {
      options: ["B", "C"],
      answer: "C",
      right: { code: "Right. Here's why.", vibe: "Right. Here's why." },
      wrong: { code: "Not quite, and it trips up most people. Here's why.", vibe: "Not quite, and it trips up most people. Here's why." },
    },
  }),
  beat({
    id: "answer",
    part: PART.machine,
    title: "Promises first, then the timer",
    short: "The answer",
    from: run["task-2"],
    focus: ["loop", "microtasks", "tasks", "stack"],
    text: {
      code: `**C** runs first: the loop always **empties the microtask queue** before it takes a single task. Only then does **B** run.

The console reads **A D C B**. That's the whole order, explained.`,
      vibe: `**C** goes first: the expediter **clears the rush rail** before taking a single regular ticket. Only then does **B** go out.

Out of the kitchen: **A, D, C, B**. That's the whole order, explained.`,
    },
  }),

  beat({
    id: "picture",
    part: PART.meaning,
    title: "The whole picture",
    short: "Big picture",
    from: atRest,
    focus: ["stack", "webapis", "microtasks", "tasks", "loop"],
    text: {
      code: `**JavaScript runs one thing at a time; the browser does the waiting; the event loop feeds finished work back in, promises first.**

That's why a long loop **freezes a page** (nothing else can run), and why \`setTimeout(fn, 0)\` means "after everything else", not "now".`,
      vibe: `**One chef cooks; the ovens do the waiting; the expediter hands finished work back, rush tickets first.**

That's why one huge order **jams the kitchen** (nothing else gets picked up), and why a zero-minute timer means "after everything else", not "now".`,
    },
  }),
];
