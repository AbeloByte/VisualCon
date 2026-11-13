import { describe, expect, it } from "vitest";
import { alongPath, BUILD_MS, clockAt, hasHappened, TRIP_MS, MOVE_IDS, topOf, TRIP_MOVES, TRIP_STATIONS, visit } from "./trip";

describe("the trip", () => {
  it("chains: every walk starts where the move before it ended", () => {
    for (let i = 1; i < MOVE_IDS.length; i++) {
      const before = TRIP_MOVES[MOVE_IDS[i - 1]].path;
      expect(TRIP_MOVES[MOVE_IDS[i]].path[0]).toBe(before.at(-1));
    }
  });

  it("goes out through the routers and comes back the same way", () => {
    expect(TRIP_MOVES.request.path).toEqual(["computer", "r1", "r2", "r3", "server"]);
    expect(TRIP_MOVES.response.path).toEqual([...TRIP_MOVES.request.path].reverse());
  });

  it("walks a path end to end, hopping between stops", () => {
    const path = TRIP_MOVES.request.path;
    expect(alongPath(path, 0)).toMatchObject({ x: TRIP_STATIONS.computer.x, y: TRIP_STATIONS.computer.y, z: 0 });
    const end = alongPath(path, 1);
    expect(end.x).toBe(TRIP_STATIONS.server.x);
    expect(end.z).toBeCloseTo(topOf("server"));
    const midLeg = alongPath(path, 1 / 8); // halfway along the first leg: in the air
    expect(midLeg.z).toBeGreaterThan(midLeg.ground);
  });

  it("keeps what has happened: the line stays open after it opens", () => {
    expect(hasHappened("connect", "connect")).toBe(true);
    expect(hasHappened("response", "connect")).toBe(true);
    expect(hasHappened("dns", "connect")).toBe(false);
  });
});

describe("trying an address", () => {
  it("finds the server and the page", () => {
    expect(visit("https://visualcon.dev/fig/browser")).toEqual({ ok: true, host: "visualcon.dev", ip: "203.0.113.7", path: "/fig/browser" });
    expect(visit("visualcon.dev")).toMatchObject({ ok: true, path: "/" });
  });

  it("stops at DNS for a name nobody has", () => {
    expect(visit("visualcom.dev")).toEqual({ ok: false, stop: "dns", host: "visualcom.dev" });
  });

  it("reaches the server but gets a 404 for a page it doesn't have", () => {
    expect(visit("visualcon.dev/fig/nope")).toMatchObject({ ok: false, stop: "server", ip: "203.0.113.7", path: "/fig/nope" });
  });

  it("says when the text isn't an address", () => {
    expect(visit("hello")).toMatchObject({ ok: false, stop: "address" });
  });
});

describe("the trip clock", () => {
  it("adds each part's time as the move that does it runs", () => {
    expect(clockAt("what")).toBe(0);
    expect(clockAt("type")).toBe(0);
    expect(clockAt("dns")).toBe(20);
    expect(clockAt("connect")).toBe(80);
    expect(clockAt("request")).toBe(120);
    expect(clockAt("response")).toBe(TRIP_MS);
    expect(clockAt("check")).toBe(TRIP_MS);
  });

  it("makes the trip most of the wait", () => {
    expect(TRIP_MS).toBeGreaterThan(BUILD_MS * 3);
  });
});
