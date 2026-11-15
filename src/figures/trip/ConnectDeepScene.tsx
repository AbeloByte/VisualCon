"use client";

import { useState } from "react";
import { AnimatePresence } from "motion/react";
import { useLens } from "@/store/settings";
import {
  CONNECT_BEATS, CONNECT_LEG, CONNECT_LOG, CONNECT_STOPS, connectBeatAt, connectDwell, LOCKED_FROM, ROUND_TRIPS, roundTrips, TCP_OPEN_FROM,
} from "./connectDeep";
import { DeepFrame, DeepLog, useWalk } from "./deepKit";
import { TRIP_LABELS, TRIP_STATIONS } from "./trip";
import { Callout, Computer, Courier, LineLock, placed, Router, Server, Wires } from "./TripStage";

// Fig. 00, deep view of "Connect". The same road as the map, without DNS: the courier crosses it four
// times, carrying one handshake message each way. The road lights up once TCP has opened the line, and the
// lock closes once the certificate is home and checked.

const LEGS = CONNECT_STOPS.length - 1;
const PART_IDS = ["computer", "r1", "r2", "r3", "server"] as const;
const PARTS = PART_IDS.map((id) => TRIP_STATIONS[id]);
const LABELS = TRIP_LABELS.filter((label) => label.at !== "dns");

function Walk({ onReplay }: { onReplay: () => void }) {
  const lens = useLens();
  const { progress, at, done } = useWalk(LEGS, CONNECT_LEG, connectDwell);
  const beatIndex = connectBeatAt(at);
  const beat = CONNECT_BEATS[beatIndex];
  const open = beatIndex >= TCP_OPEN_FROM;
  const locked = beatIndex >= LOCKED_FROM;
  const trips = roundTrips(beatIndex);

  return (
    <>
      <DeepFrame
        label="Deep view of Connect: SYN, SYN-ACK and ACK open the line, then the server's certificate comes back and the line is locked. Two round trips."
        parts={PARTS}
        wires={<Wires open={open} dns={false} />}
        floor={PART_IDS.map((id) => {
          const s = TRIP_STATIONS[id];
          return (
            <div key={id} className="absolute" style={{ ...placed(s), transformStyle: "preserve-3d" }}>
              {id === "computer" && <Computer dim={false} active={beat.at === "computer"} typed locked={locked} received={false} />}
              {id === "server" && <Server dim={false} active={beat.at === "server"} lens={lens} busy={beat.at === "server"} />}
              {s.round && <Router dim={false} active={false} />}
            </div>
          );
        })}
        over={(turn) => (
          <>
            {LABELS.map((label) => (
              <Callout key={label.at} label={label} lens={lens} turn={turn} dim={false} />
            ))}
            <AnimatePresence>{locked && <LineLock key="lock" turn={turn} delay={0.2} />}</AnimatePresence>
            <Courier stops={CONNECT_STOPS} progress={progress} turn={turn} cargo={beat.cargo?.[lens]} says={beat.says[lens]} arriveIn={0} />
          </>
        )}
      />
      <DeepLog
        title="what “Connect” really is"
        done={done}
        onReplay={onReplay}
        tally={
          <span className={`rounded-full border px-1.5 font-mono text-[10px] transition-colors duration-300 ${trips === ROUND_TRIPS ? "border-cobalt-bright text-cobalt-bright" : "border-ink/40 text-ink-muted"}`}>
            round trips {trips} / {ROUND_TRIPS}
          </span>
        }
        lines={CONNECT_LOG.map((line) => ({ text: line.text[lens], reached: beatIndex >= line.from }))}
      />
    </>
  );
}

// Replay starts the walk over by mounting a fresh one.
export function ConnectDeepScene() {
  const [run, setRun] = useState(0);
  return <Walk key={run} onReplay={() => setRun((n) => n + 1)} />;
}
