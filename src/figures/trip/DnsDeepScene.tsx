"use client";

import { useState } from "react";
import { Box } from "@/components/stage/Box";
import type { Lens } from "@/content/types";
import { useLens } from "@/store/settings";
import { DeepFrame, DeepLog, useWalk } from "./deepKit";
import { DNS_BEATS, DNS_LEG, DNS_LOG, DNS_PART_IDS, DNS_PARTS, DNS_REMEMBERED_FROM, dnsStop, type DnsPart } from "./dnsDeep";
import { cornerOf, TRIP_FLOOR, TRIP_STATIONS } from "./trip";
import { Computer, Courier, Leds, Pin, placed, Slots } from "./TripStage";

// Fig. 00, deep view of "Ask DNS". The map's single DNS cabinet opens up into what's really behind it:
// a resolver that asks a root server, the .dev servers and the site's name server, one after another.
// The courier walks the whole chain by itself; the record underneath fills in as it goes.

const STOPS = DNS_BEATS.map((b) => dnsStop(b.at));
const LEGS = STOPS.length - 1;
const SCENE_PARTS = [TRIP_STATIONS.computer, ...DNS_PART_IDS.map((id) => DNS_PARTS[id])];
const dwell = (stop: number) => DNS_BEATS[stop].dwell;

// A name server in the chain: a small tower. What it knows is written on top.
function ChainServer({ part, lens, active }: { part: DnsPart; lens: Lens; active: boolean }) {
  return (
    <Box
      depth={part.tall}
      active={active}
      front={
        <div className="absolute inset-0 flex flex-col">
          {[0, 1].map((unit) => (
            <div key={unit} className="flex flex-1 items-center gap-1.5 border-b border-paper/40 px-1.5 last:border-b-0">
              <span className="flex flex-1 flex-col gap-[2px]">
                <span className="h-px bg-paper/60" />
                <span className="h-px bg-paper/60" />
              </span>
              <Leds busy={active} dark />
            </div>
          ))}
        </div>
      }
      side={<Slots count={4} />}
    >
      <span className="absolute inset-x-1.5 top-1.5 font-mono text-[7px] leading-tight text-ink-muted">{part.knows?.[lens]}</span>
    </Box>
  );
}

// The resolver: the one that does the asking. Its notes start empty and end holding the answer.
function Resolver({ part, lens, active, remembered }: { part: DnsPart; lens: Lens; active: boolean; remembered: boolean }) {
  const row = lens === "code" ? ["visualcon.dev", "203.0.113.7"] : ["VisualCon", "12 Plan St."];
  return (
    <Box
      depth={part.tall}
      active={active}
      front={
        <div className="absolute inset-0 flex items-center gap-1.5 px-2">
          <span className="font-mono text-[6px] uppercase leading-none tracking-widest text-paper">{lens === "code" ? "asks for you" : "asks around"}</span>
          <span className="ml-auto">
            <Leds busy={active} dark />
          </span>
        </div>
      }
      side={<Slots count={3} />}
    >
      <div className="absolute inset-0 flex flex-col gap-1 p-2 font-mono text-[7px] leading-tight">
        <span className="text-[8px] font-bold uppercase tracking-widest">{lens === "code" ? "cache" : "notes"}</span>
        {remembered ? (
          <>
            <span className="flex justify-between rounded-sm bg-warning/30 px-1 font-bold">
              <span>{row[0]}</span>
              <span>{row[1]}</span>
            </span>
            <span className="px-1 text-ink-muted">{lens === "code" ? "TTL 1 h" : "keep 1 h"}</span>
          </>
        ) : (
          <span className="px-1 text-ink-muted">{lens === "code" ? "visualcon.dev: ?" : "VisualCon: ?"}</span>
        )}
      </div>
    </Box>
  );
}

// The lines on the tray: you to the resolver, and the resolver out to each server it asks.
function ChainWires() {
  const { width: w, height: h } = TRIP_FLOOR;
  const r = DNS_PARTS.resolver;
  const c = TRIP_STATIONS.computer;
  return (
    <svg viewBox={`${-w / 2} ${-h / 2} ${w} ${h}`} className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
      <line x1={c.x} y1={c.y} x2={r.x} y2={r.y} className="stroke-ink/35" strokeWidth="3" />
      {(["root", "tld", "ns"] as const).map((id) => (
        <line key={id} x1={r.x} y1={r.y} x2={DNS_PARTS[id].x} y2={DNS_PARTS[id].y} className="stroke-ink-muted" strokeWidth="1.5" strokeDasharray="4 3" />
      ))}
    </svg>
  );
}

function Walk({ onReplay }: { onReplay: () => void }) {
  const lens = useLens();
  const { progress, at, done } = useWalk(LEGS, DNS_LEG, dwell);
  const beat = DNS_BEATS[at];

  return (
    <>
      <DeepFrame
        label="Deep view of DNS: your browser asks a resolver, which asks a root server, a .dev server and then visualcon.dev's name server, and returns 203.0.113.7."
        parts={SCENE_PARTS}
        wires={<ChainWires />}
        floor={
          <>
            <div className="absolute" style={{ ...placed(TRIP_STATIONS.computer), transformStyle: "preserve-3d" }}>
              <Computer dim={false} active={beat.at === "computer"} typed locked={false} received={false} />
            </div>
            {DNS_PART_IDS.map((id) => {
              const part = DNS_PARTS[id];
              const active = beat.at === id;
              return (
                <div key={id} className="absolute" style={{ ...placed(part), transformStyle: "preserve-3d" }}>
                  {id === "resolver" ? (
                    <Resolver part={part} lens={lens} active={active} remembered={at >= DNS_REMEMBERED_FROM} />
                  ) : (
                    <ChainServer part={part} lens={lens} active={active} />
                  )}
                </div>
              );
            })}
          </>
        }
        over={(turn) => (
          <>
            {DNS_PART_IDS.map((id) => {
              const part = DNS_PARTS[id];
              const corner = cornerOf(part, part.corner);
              return <Pin key={id} x={corner.x} y={corner.y} z={part.tall} side={part.side} text={part.name[lens]} turn={turn} />;
            })}
            <Courier stops={STOPS} progress={progress} turn={turn} cargo={beat.cargo?.[lens]} says={beat.says[lens]} arriveIn={0} />
          </>
        )}
      />
      <DeepLog
        title="what “Ask DNS” really is"
        done={done}
        onReplay={onReplay}
        lines={DNS_LOG.map((line) => ({ text: line.text[lens], reached: at >= line.from }))}
      />
    </>
  );
}

// Replay starts the walk over by mounting a fresh one.
export function DnsDeepScene() {
  const [run, setRun] = useState(0);
  return <Walk key={run} onReplay={() => setRun((n) => n + 1)} />;
}
