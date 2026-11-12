import type { Ask, Lensed, StoryStep } from "@/content/types";
import type { StationId } from "./machine";
import { DEFAULT_PROGRAM, readout, simulate, type Machine, type Snapshot } from "./sim";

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
  from: Snapshot; // the machine state shown with this text
  focus?: StationId[]; // parts to light; defaults to the snapshot's own
  text: Lensed;
  ask?: Ask;
};

function beat({ id, part, title, from, focus, text, ask }: BeatSpec): Beat {
  return { ...from, id, part, label: title, caption: text, ask, focus: focus ?? from.focus, note: null, spotlight: true };
}

// One state the simulator doesn't record on its own: B's 0 ms timer going off, before line three runs.
// The setTimeout frame has popped, and B's callback has moved from the timer to the task queue.
const afterSetTimeout = run["line-1"];
const timerFired: Machine = {
  ...afterSetTimeout.machine,
  stack: afterSetTimeout.machine.stack.slice(0, 1),
  timers: [],
  tasks: afterSetTimeout.machine.timers,
};
const timerSnapshot: Snapshot = {
  ...afterSetTimeout,
  machine: timerFired,
  readout: readout(timerFired),
  phase: "timer",
  cursor: { line: 1, part: "callback" },
};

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

export const LOOP_STORY: Beat[] = [
  beat({
    id: "what",
    part: PART.what,
    title: "What is the event loop?",
    from: run.idle,
    focus: ["loop"],
    text: {
      code: `The **event loop** is the part of the browser that decides **what JavaScript runs next**.

JavaScript can only do one thing at a time. So something has to line up all the work that's waiting (timers going off, clicks, replies from a server) and feed it in, one piece at a time, whenever JavaScript is free. That's the event loop.

To see why it's needed and how it works, we'll build up this machine one piece at a time.`,
      vibe: `The **event loop** is the kitchen's **expediter**: the person who decides **what the chef works on next**.

There's only one chef. So someone has to line up all the waiting work (oven timers, new orders, deliveries) and hand it over, one ticket at a time, whenever the chef is free. That's the expediter.

To see why that job exists and how it works, we'll walk through the kitchen one station at a time.`,
    },
  }),

  beat({
    id: "one-thing",
    part: PART.problem,
    title: "One thing at a time",
    from: run.idle,
    focus: ["stack"],
    text: {
      code: `JavaScript has a strict limit: it can only do **one thing at a time**. Everything your code does happens in one place, the **call stack**, one step after another.

That keeps things simple: two pieces of your code can never trip over each other.`,
      vibe: `This kitchen has a strict limit: there's only **one chef**, and the chef does one thing at a time. Every dish is made in the chef's hands, one after another.

That keeps things simple: nobody ever bumps into anybody.`,
    },
  }),
  beat({
    id: "waiting",
    part: PART.problem,
    title: "So why doesn't everything freeze?",
    from: run.idle,
    focus: ["stack"],
    text: {
      code: `But a web page does a lot of **waiting**: for a timer, for data from a server, for the user to click.

If JavaScript stood still for every wait, the whole page would freeze until it was done. It doesn't. So something else must be doing the waiting. Let's run a small program and watch.`,
      vibe: `But a kitchen does a lot of **waiting**: for the oven, for a delivery, for the next customer.

If the one chef stood still for every wait, nothing else would get cooked. That doesn't happen. So something else must be doing the waiting. Let's take four orders and watch.`,
    },
  }),

  beat({
    id: "sync",
    part: PART.machine,
    title: "Plain code runs right away",
    from: run["line-0"],
    focus: ["stack"],
    text: {
      code: `First line: \`console.log("A")\`. Nothing to wait for, so it goes onto the stack, runs, and comes off.

The console shows **A**. This is **synchronous** code: it runs immediately, in order.`,
      vibe: `First order: dish A. Nothing to wait for, so the chef makes it and sends it out.

**A** is served. Quick jobs are done on the spot, in order.`,
    },
  }),
  beat({
    id: "handoff",
    part: PART.machine,
    title: "Waiting is handed off",
    from: run["line-1"],
    focus: ["stack", "webapis"],
    text: {
      code: `Line two has to wait: \`setTimeout\` means "run this later".

Here's the answer to the freezing problem: JavaScript **doesn't do the waiting**. It hands the job to the browser's **Web APIs** (timers, network, clicks), which wait on their own. JavaScript moves straight on.

The browser waits, so JavaScript never has to.`,
      vibe: `Dish B needs the oven. Here's the answer: the chef **doesn't do the waiting**.

B goes in the oven with a timer, and the **oven** watches it. The chef moves straight on to the next order.

The ovens wait, so the chef never has to.`,
    },
  }),
  beat({
    id: "queued",
    part: PART.machine,
    title: "Finished work waits its turn",
    from: timerSnapshot,
    focus: ["webapis", "tasks"],
    text: {
      code: `The timer goes off, so B's callback is ready to run. But it can't just jump onto the stack: the stack is busy running your script, and it only does one thing at a time.

So it waits in line, in the **task queue**. Finished work queues up until JavaScript is free.`,
      vibe: `B's oven pings. The dish is ready. But it can't be shoved into the chef's hands: the chef is busy.

So its ticket goes on the **ticket rail**, in line. Finished work waits until the chef is free.`,
    },
  }),
  beat({
    id: "microtask",
    part: PART.machine,
    title: "A second, faster line",
    from: run["line-2"],
    focus: ["stack", "microtasks"],
    text: {
      code: `Line three uses a promise. When a promise settles, the code waiting on it (\`.then\`) queues up too, but in a separate line: the **microtask queue**.

Why a separate line? A promise's follow-up is usually **the rest of the job you're already doing**. The browser lets you finish that before it deals with anything new from outside.`,
      vibe: `Order C is a follow-up to a dish already in progress, like the sauce for a plate on the pass. Its ticket goes on a separate rail: the **rush rail**.

Why separate? Follow-ups finish **a job that's already under way**. They get done before the kitchen starts anything new.`,
    },
  }),
  beat({
    id: "no-interrupts",
    part: PART.machine,
    title: "Your code always finishes first",
    from: run["line-3"],
    focus: ["stack", "microtasks", "tasks"],
    text: {
      code: `Line four prints **D**. Notice: B and C are both ready, but neither has run.

Nothing interrupts your code. Callbacks only ever run **after** the code that's running has finished.`,
      vibe: `Dish D goes out. Notice: B and C are both ready, but neither has been touched.

Nothing interrupts the chef mid-order. Waiting tickets only get picked up **after** the current orders are done.`,
    },
  }),
  beat({
    id: "loop",
    part: PART.machine,
    title: "Enter the event loop",
    from: run.end,
    focus: ["loop", "stack"],
    text: {
      code: `Your script has finished, and the stack is empty. Now the last piece steps in: the **event loop**.

It follows one rule, over and over: **when the stack is empty, take the next waiting callback and run it.** That's how waiting work gets back into JavaScript.`,
      vibe: `The orders are done, and the chef's hands are free. Now the last person steps in: the **expediter**.

One rule, all day long: **when the chef is free, hand over the next ticket.** That's how finished work gets back to the chef.`,
    },
  }),
  beat({
    id: "check",
    part: PART.machine,
    title: "Check: which comes first?",
    from: run.end,
    focus: ["microtasks", "tasks"],
    text: {
      code: `Use what you've seen. B was queued first, in the task queue. C is in the microtask queue.

Which one does the loop run first?`,
      vibe: `Use what you've seen. B's ticket was on its rail first. C is on the rush rail.

Which one goes to the chef first?`,
    },
    ask: {
      options: ["B", "C"],
      answer: "C",
      right: { code: "Right. Here's why.", vibe: "Right. Here's why." },
      wrong: { code: "Not quite, and it trips up most people. Here's why.", vibe: "Not quite, and it trips up most people. Here's why." },
    },
  }),
  beat({
    id: "micro-first",
    part: PART.machine,
    title: "Follow-ups go first",
    from: run["micro-1"],
    text: {
      code: `**C** runs first. The loop **empties the microtask queue completely** before it takes even one task.

That's the "finish the job you're doing first" rule: promise follow-ups always beat anything new, however long it has been waiting.`,
      vibe: `**C** goes first. The expediter **clears the whole rush rail** before taking a single regular ticket.

Follow-ups finish the job under way, so they always beat anything new, however long it has been waiting.`,
    },
  }),
  beat({
    id: "task-last",
    part: PART.machine,
    title: "Then the task",
    from: run["task-2"],
    text: {
      code: `Only now does **B** run. Its timer went off long ago. It simply had to wait for the stack to empty **and** for every microtask to finish.

The console reads **A D C B**, and the machine is idle again, until the next timer, click or reply comes in.`,
      vibe: `Only now does dish **B** go out. Its oven pinged long ago. It simply had to wait for the chef **and** the whole rush rail.

That's **A, D, C, B** out of the kitchen. The kitchen is quiet again, until the next order comes in.`,
    },
  }),

  beat({
    id: "meaning",
    part: PART.meaning,
    title: "What this explains",
    from: atRest,
    focus: ["stack", "webapis", "microtasks", "tasks", "loop"],
    text: {
      code: `Three things you can now explain:

- **A page freezes** when code keeps the stack busy for a long time. Until it finishes, the loop can't run anything else, not even a click handler.
- **\`setTimeout(fn, 0)\` doesn't mean "now".** It means "after the current code, and after every pending promise".
- **Code after \`await\` resumes as a microtask.** That's why it runs before timers and clicks that are already waiting.`,
      vibe: `Three things you can now explain:

- **The kitchen jams** when the chef gets stuck on one huge order. Nothing else gets picked up, not even a waiting customer.
- **A zero-minute oven timer doesn't mean "now".** It means "after the current orders, and after every rush ticket".
- **Follow-ups jump the line.** Finishing a job under way always comes before starting anything new.`,
    },
  }),
  beat({
    id: "picture",
    part: PART.meaning,
    title: "The whole machine",
    from: atRest,
    focus: ["stack", "webapis", "microtasks", "tasks", "loop"],
    text: {
      code: `In one sentence: **JavaScript runs one thing at a time; the browser does the waiting; the event loop feeds finished work back in, promises first.**

Now prove it to yourself. Write your own lines in the sandbox below, predict the order, and run them on this machine.`,
      vibe: `In one sentence: **one chef cooks; the ovens do the waiting; the expediter hands finished work back, rush tickets first.**

Now prove it to yourself. Write your own orders in the sandbox below, predict what comes out, and run them through the kitchen.`,
    },
  }),
];
