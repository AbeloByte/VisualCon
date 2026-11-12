import type { BuildStep, Lensed, Reading } from "@/content/types";
import type { StationId } from "./machine";

// A tiny event loop. It runs a program made of four kinds of line, and records the whole machine after
// every move: what's on the stack, what's waiting where, and what has been logged so far.
//
//   log      console.log("A")                              runs now
//   timeout  setTimeout(() => console.log("B"), 0)          the timer hands its callback to the task queue
//   then     Promise.resolve().then(() => console.log("C")) its callback goes straight to the microtask queue
//   queue    queueMicrotask(() => console.log("E"))          the same, without a promise
//
// The rules it follows are the real ones: the script runs to the end first; then the loop empties the
// microtask queue completely before it takes one task; and a timer only queues its callback once it has
// gone off. A 0 ms timer goes off by the next line; longer ones go off once the script is done, shortest
// first. (The script here takes no time at all, so every longer timer is still running when it ends.)

export type Line = { kind: "log" | "timeout" | "then" | "queue"; value: string; delay?: number };

// Something that can sit in a station: a stack frame, or a callback on its way through the machine.
// The id is stable from the moment a job exists, so the stage can slide it from one station to the next.
export type Job = { id: string; label: string; callback: boolean };

export type Machine = {
  stack: Job[]; // bottom first
  timers: Job[]; // waiting inside the Web APIs
  microtasks: Job[]; // front of the queue first
  tasks: Job[];
  output: string[];
  ticks: number; // how many times the loop has handed a callback to the stack
};

// "timer" is a timer going off mid-script: its callback moves to the task queue. The story shows it as
// its own step; a plain run folds it into the next line.
export type Phase = "idle" | "script" | "timer" | "end" | "microtask" | "task";

// Which line of the program this move belongs to: the line itself running, or its callback later.
export type Cursor = { line: number; part: "line" | "callback" };

// A short note pinned to the tile that just moved: the one thing to notice on this move.
export type Note = { jobId: string; text: Lensed };

export type Snapshot = BuildStep & {
  machine: Machine;
  phase: Phase;
  focus: StationId[];
  cursor: Cursor | null;
  note: Note | null;
};

export const DEFAULT_PROGRAM: Line[] = [
  { kind: "log", value: "A" },
  { kind: "timeout", value: "B" },
  { kind: "then", value: "C" },
  { kind: "log", value: "D" },
];

const SOURCE: Record<Line["kind"], (v: string) => string> = {
  log: (v) => `console.log("${v}")`,
  timeout: (v) => `setTimeout(${v})`,
  then: (v) => `.then(${v})`,
  queue: (v) => `queueMicrotask(${v})`,
};

// What the frame on the stack is called while that line runs.
const FRAME: Record<Line["kind"], (v: string) => string> = {
  log: (v) => `log("${v}")`,
  timeout: () => "setTimeout",
  then: () => "then",
  queue: () => "queueMicro…",
};

const callbackLabel = (v: string) => `cb ${v}`;

// A line as the code panel shows it, cut around its callback so the panel can light just that part
// when the callback runs later. A plain log has no callback.
export function sourceOf({ kind, value, delay = 0 }: Line): { before: string; callback: string; after: string } {
  const log = `console.log("${value}")`;
  switch (kind) {
    case "log":
      return { before: `${log};`, callback: "", after: "" };
    case "timeout":
      return { before: "setTimeout(", callback: `() => ${log}`, after: `, ${delay});` };
    case "then":
      return { before: "Promise.resolve().then(", callback: `() => ${log}`, after: ");" };
    case "queue":
      return { before: "queueMicrotask(", callback: `() => ${log}`, after: ");" };
  }
}

function lineNote({ kind, value }: Line): Lensed {
  switch (kind) {
    case "log":
      return { code: `runs now: prints ${value}`, vibe: `plated now: ${value}` };
    case "timeout":
      return { code: "waits for the timer", vibe: "in the oven" };
    case "then":
    case "queue":
      return { code: "queued as a microtask", vibe: "on the rush rail" };
  }
}

function lineCaption({ kind, value, delay = 0 }: Line): Lensed {
  switch (kind) {
    case "log":
      return {
        code: `console.log("${value}") goes on the stack, prints ${value} and pops off. Synchronous code runs right now.`,
        vibe: `The chef plates dish ${value} straight away. Quick jobs never leave the chef's hands.`,
      };
    case "timeout":
      return {
        code: `setTimeout hands its callback to the browser's timer (${delay} ms) and returns at once. The stack doesn't wait for it.`,
        vibe: `Dish ${value} goes in the oven with a timer. The chef doesn't stand there watching it.`,
      };
    case "then":
      return {
        code: `The promise is already resolved, so .then puts its callback straight on the microtask queue. It still has to wait for the stack.`,
        vibe: `Dish ${value}'s ticket goes on the rush rail. Rush or not, the chef finishes the current order first.`,
      };
    case "queue":
      return {
        code: `queueMicrotask puts its callback straight on the microtask queue: the same queue as .then, with no promise involved.`,
        vibe: `Dish ${value}'s ticket goes straight on the rush rail. It still waits for the chef's hands to be free.`,
      };
  }
}

const empty = (): Machine => ({ stack: [], timers: [], microtasks: [], tasks: [], output: [], ticks: 0 });
const copy = (m: Machine): Machine => ({
  stack: [...m.stack],
  timers: [...m.timers],
  microtasks: [...m.microtasks],
  tasks: [...m.tasks],
  output: [...m.output],
  ticks: m.ticks,
});

export function readout(m: Machine): Reading[] {
  return [
    { label: "Stack", value: String(m.stack.length) },
    { label: "Microtasks", value: String(m.microtasks.length) },
    { label: "Tasks", value: String(m.tasks.length) },
    { label: "Console", value: m.output.length ? m.output.join(" ") : "–" },
  ];
}

// Every state the machine passes through, one per button on the action rail.
export function simulate(program: Line[]): Snapshot[] {
  const snapshots: Snapshot[] = [];
  let m = empty();

  // Where the next record() points: set just before each move is recorded.
  let cursor: Cursor | null = null;
  let note: Note | null = null;
  const record = (
    id: string,
    label: string,
    phase: Phase,
    focus: StationId[],
    caption: Lensed,
    status: string,
    tone: BuildStep["tone"],
  ) => snapshots.push({ id, label, phase, focus, caption, status, tone, cursor, note, machine: m, readout: readout(m) });

  record("idle", "Machine at rest", "idle", [], {
    code: "Nothing is running. The call stack is empty, both queues are empty, and the loop is waiting for work.",
    vibe: "The kitchen is quiet. The chef's hands are free, the rails are empty, and the expediter is waiting.",
  }, "IDLE", "idle");

  // Timers that have gone off move their callbacks to the task queue. Mid-script only 0 ms timers have;
  // once the script is done, the rest go off too, shortest delay first (ties in the order they were set).
  const delays = new Map<string, number>();
  const fireTimers = (scriptOver: boolean) => {
    const due = m.timers
      .filter((j) => scriptOver || delays.get(j.id) === 0)
      .sort((a, b) => delays.get(a.id)! - delays.get(b.id)!);
    m.tasks.push(...due);
    m.timers = m.timers.filter((j) => !due.includes(j));
    return due.length > 0;
  };

  const script: Job = { id: "script", label: "script", callback: false };
  program.forEach((line, i) => {
    m = copy(m);
    const timerFired = fireTimers(false);
    m.stack = [script, { id: `line-${i}`, label: FRAME[line.kind](line.value), callback: false }];
    const job: Job = { id: `cb-${i}`, label: callbackLabel(line.value), callback: true };
    if (line.kind === "log") m.output.push(line.value);
    if (line.kind === "timeout") {
      m.timers.push(job);
      delays.set(job.id, line.delay ?? 0);
    }
    const microtask = line.kind === "then" || line.kind === "queue";
    if (microtask) m.microtasks.push(job);

    const focus: StationId[] = ["stack"];
    if (line.kind === "timeout") focus.push("webapis");
    if (microtask) focus.push("microtasks");
    if (timerFired) focus.push("tasks");
    const caption = lineCaption(line);
    cursor = { line: i, part: "line" };
    note = { jobId: line.kind === "log" ? `line-${i}` : job.id, text: lineNote(line) };
    const meanwhile: Lensed = timerFired
      ? { code: " Meanwhile the timer went off: its callback joins the task queue.", vibe: " Meanwhile an oven pinged: its ticket joins the ticket rail." }
      : { code: "", vibe: "" };
    record(`line-${i}`, SOURCE[line.kind](line.value), "script", focus,
      { code: caption.code + meanwhile.code, vibe: caption.vibe + meanwhile.vibe }, "RUNNING", "work");
  });

  // The script returns. Any timer still pending goes off now, before the loop looks at the queues.
  m = copy(m);
  const lateTimers = fireTimers(true);
  m.stack = [];
  cursor = null;
  note = null;
  record("end", "Script ends", "end", lateTimers ? ["stack", "tasks"] : ["stack", "loop"], {
    code: "The script returns and the stack is empty. Only now does the event loop look at the queues, microtasks first.",
    vibe: "The chef's hands are free at last. Only now does the expediter hand over the next ticket, rush rail first.",
  }, "STACK EMPTY", "transit");

  // One callback from the front of a queue onto the stack. Its log runs as it lands.
  const runNext = (from: "microtasks" | "tasks", why: Lensed) => {
    m = copy(m);
    const job = m[from].shift()!;
    m.stack = [job];
    m.output.push(job.label.replace(/^cb /, ""));
    m.ticks += 1;
    cursor = { line: Number(job.id.replace("cb-", "")), part: "callback" };
    note = { jobId: job.id, text: why };
  };

  // Drain every microtask, then take one task; repeat. (Callbacks here only log, so they queue nothing new.)
  while (m.microtasks.length || m.tasks.length) {
    while (m.microtasks.length) {
      runNext("microtasks", { code: "microtasks go first", vibe: "rush rail first" });
      const value = m.output.at(-1)!;
      record(`micro-${m.ticks}`, `Run microtask ${value}`, "microtask", ["loop", "microtasks", "stack"], {
        code: `The loop moves ${value}'s callback from the microtask queue to the stack, and it prints ${value}. Microtasks always go first.`,
        vibe: `The expediter clears the rush rail first: ticket ${value} goes to the chef, and dish ${value} goes out.`,
      }, "MICROTASK", "work");
    }
    if (m.tasks.length) {
      runNext("tasks", { code: "one task, once microtasks are done", vibe: "regular ticket, last" });
      const value = m.output.at(-1)!;
      record(`task-${m.ticks}`, `Run task ${value}`, "task", ["loop", "tasks", "stack"], {
        code: `The microtask queue is empty, so the loop takes one task: ${value}'s timer callback prints ${value}. A timer always waits for the stack and every microtask, even at 0 ms.`,
        vibe: `The rush rail is clear, so the expediter takes the next regular ticket: dish ${value}. Oven dishes always wait for the rush rail.`,
      }, "TASK", "work");
    }
  }

  // The last move leaves everything run and both queues empty.
  const last = snapshots.at(-1)!;
  last.status = "DONE";
  last.tone = "ok";
  return snapshots;
}
