import { describe, expect, it } from "vitest";
import { DNS_BEATS, DNS_LOG, DNS_PARTS, DNS_REMEMBERED_FROM, dnsStop } from "./dnsDeep";
import { TRIP_FLOOR } from "./trip";

describe("the DNS deep view", () => {
  it("starts and ends at your computer", () => {
    expect(DNS_BEATS[0].at).toBe("computer");
    expect(DNS_BEATS.at(-1)?.at).toBe("computer");
  });

  it("asks down the chain in order, coming back to the resolver after every answer", () => {
    const asked = DNS_BEATS.map((b) => b.at).filter((at) => at !== "computer" && at !== "resolver");
    expect(asked).toEqual(["root", "tld", "ns"]);
    DNS_BEATS.forEach((beat, i) => {
      if (beat.at === "root" || beat.at === "tld" || beat.at === "ns") {
        expect(DNS_BEATS[i - 1].at).toBe("resolver");
        expect(DNS_BEATS[i + 1].at).toBe("resolver");
      }
    });
  });

  it("only carries the number once the name server has given it", () => {
    const first = DNS_BEATS.findIndex((b) => b.cargo?.code === "203.0.113.7");
    expect(DNS_BEATS[first].at).toBe("ns");
    expect(DNS_BEATS.at(-1)?.cargo?.code).toBe("203.0.113.7");
    expect(DNS_BEATS[DNS_REMEMBERED_FROM].at).toBe("resolver");
    expect(DNS_REMEMBERED_FROM).toBeGreaterThan(first);
  });

  it("writes each log line at a stop that exists, in order", () => {
    const froms = DNS_LOG.map((l) => l.from);
    expect([...froms].sort((a, b) => a - b)).toEqual(froms);
    expect(Math.max(...froms)).toBe(DNS_BEATS.length - 1);
  });

  it("keeps every part on the floor, and stands the courier on top of it", () => {
    for (const p of Object.values(DNS_PARTS)) {
      expect(Math.abs(p.x) + p.width / 2).toBeLessThanOrEqual(TRIP_FLOOR.width / 2);
      expect(Math.abs(p.y) + p.height / 2).toBeLessThanOrEqual(TRIP_FLOOR.height / 2);
      expect(dnsStop(p.id)).toEqual({ x: p.x, y: p.y, z: p.tall });
    }
  });
});
