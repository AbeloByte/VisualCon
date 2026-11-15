import { describe, expect, it } from "vitest";
import {
  CONNECT_BEATS, CONNECT_HOPS, CONNECT_LOG, CONNECT_STOPS, connectBeatAt, connectDwell, LOCKED_FROM, ROUND_TRIPS, roundTrips, TCP_OPEN_FROM,
} from "./connectDeep";
import { stopOf } from "./trip";

describe("the Connect deep view", () => {
  it("goes back and forth between your computer and the server, ending at home", () => {
    expect(CONNECT_BEATS.map((b) => b.at)).toEqual(["computer", "server", "computer", "server", "computer"]);
  });

  it("is the TCP handshake, then the TLS one", () => {
    expect(CONNECT_BEATS.map((b) => b.cargo?.code)).toEqual(["SYN", "SYN-ACK", "ACK + TLS hello", "certificate + key", undefined]);
  });

  it("crosses every router on each crossing, and ends each crossing at the right end", () => {
    expect(CONNECT_STOPS).toHaveLength((CONNECT_BEATS.length - 1) * CONNECT_HOPS + 1);
    CONNECT_BEATS.forEach((beat, i) => {
      expect(CONNECT_STOPS[i * CONNECT_HOPS]).toEqual(stopOf(beat.at));
      expect(connectBeatAt(i * CONNECT_HOPS)).toBe(i);
    });
    expect(connectBeatAt(CONNECT_HOPS - 1)).toBe(0); // still on the way: the first message hasn't landed
  });

  it("waits only at the two ends", () => {
    expect(connectDwell(1)).toBe(0);
    expect(connectDwell(CONNECT_HOPS)).toBe(CONNECT_BEATS[1].dwell);
  });

  it("takes two round trips: one to open the line, one to lock it", () => {
    expect(roundTrips(TCP_OPEN_FROM)).toBe(1);
    expect(roundTrips(LOCKED_FROM)).toBe(2);
    expect(ROUND_TRIPS).toBe(2);
    expect(LOCKED_FROM).toBe(CONNECT_BEATS.length - 1);
  });

  it("writes each log line at a beat that exists, in order", () => {
    const froms = CONNECT_LOG.map((l) => l.from);
    expect([...froms].sort((a, b) => a - b)).toEqual(froms);
    expect(Math.max(...froms)).toBe(CONNECT_BEATS.length - 1);
  });
});
