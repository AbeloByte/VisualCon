import { describe, expect, it } from "vitest";
import { DEFAULT_PROGRAM, simulate, type Line } from "./sim";

const final = (program: Line[]) => simulate(program).at(-1)!.machine;

describe("simulate", () => {
  it("prints the classic puzzle in the real order: sync, then microtasks, then tasks", () => {
    expect(final(DEFAULT_PROGRAM).output).toEqual(["A", "D", "C", "B"]);
  });

  it("records one step per line, the script ending, and one per callback the loop runs", () => {
    expect(simulate(DEFAULT_PROGRAM).map((s) => s.id)).toEqual([
      "idle", "line-0", "line-1", "line-2", "line-3", "end", "micro-1", "task-2",
    ]);
  });

  it("drains every microtask before it takes a task, wherever they were written", () => {
    const program: Line[] = [
      { kind: "timeout", value: "T1" },
      { kind: "then", value: "M1" },
      { kind: "timeout", value: "T2" },
      { kind: "then", value: "M2" },
    ];
    expect(final(program).output).toEqual(["M1", "M2", "T1", "T2"]);
  });

  it("keeps a timer's callback in the Web APIs until the line after it, then queues it as a task", () => {
    const [, , setTimer, nextLine] = simulate(DEFAULT_PROGRAM);
    expect(setTimer.machine.timers.map((j) => j.id)).toEqual(["cb-1"]);
    expect(setTimer.machine.tasks).toEqual([]);
    expect(nextLine.machine.timers).toEqual([]);
    expect(nextLine.machine.tasks.map((j) => j.id)).toEqual(["cb-1"]);
  });

  it("moves the same job from queue to stack, so the stage can slide it across", () => {
    const steps = simulate(DEFAULT_PROGRAM);
    const queued = steps.find((s) => s.id === "end")!.machine.microtasks[0];
    const running = steps.find((s) => s.id === "micro-1")!.machine.stack[0];
    expect(running.id).toBe(queued.id);
  });

  it("never mutates an earlier snapshot", () => {
    const steps = simulate(DEFAULT_PROGRAM);
    expect(steps[0].machine.output).toEqual([]);
    expect(steps[1].machine.output).toEqual(["A"]);
    expect(steps[1].machine.stack.map((j) => j.label)).toEqual(["script", 'log("A")']);
  });

  it("points the code panel at the line running, then at each callback as the loop runs it", () => {
    const cursors = simulate(DEFAULT_PROGRAM).map((s) => s.cursor && `${s.cursor.part}:${s.cursor.line}`);
    expect(cursors).toEqual([null, "line:0", "line:1", "line:2", "line:3", null, "callback:2", "callback:1"]);
  });

  it("pins every note to a tile that is in the machine on that move", () => {
    for (const step of simulate(DEFAULT_PROGRAM)) {
      if (!step.note) continue;
      const { stack, timers, microtasks, tasks } = step.machine;
      expect([...stack, ...timers, ...microtasks, ...tasks].map((j) => j.id)).toContain(step.note.jobId);
    }
  });

  it("ends on DONE, and a script with nothing async is done when it ends", () => {
    expect(simulate(DEFAULT_PROGRAM).at(-1)!.status).toBe("DONE");
    const syncOnly = simulate([{ kind: "log", value: "A" }]);
    expect(syncOnly.at(-1)!.id).toBe("end");
    expect(syncOnly.at(-1)!.tone).toBe("ok");
  });
});
