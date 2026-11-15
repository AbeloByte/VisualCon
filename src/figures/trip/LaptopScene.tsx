"use client";

import { useEffect, useState } from "react";
import { m, MotionConfig, useReducedMotion, useTransform } from "motion/react";
import { Box } from "@/components/stage/Box";
import { ISO_TILT, project } from "@/components/stage/iso";
import { useElementWidth } from "@/components/stage/useElementWidth";
import { useTurntable } from "@/components/stage/useTurntable";
import { useLens } from "@/store/settings";
import { TRIP_MOVES, type TripMoveId } from "./trip";
import { CourierCube, EXTENT, MAX_SCALE, tripFrameHeight } from "./TripStage";

// Fig. 00's opening close-up: your laptop, a browser open on a new tab. On "Type URL" the address types
// itself in, Enter goes down, and the page starts loading. Then the stage pulls back to the map.
// Drawn like the other stages: real CSS 3D on the isometric camera, so the screen's text stays crisp.

const BASE = { width: 300, height: 200, thick: 9 }; // the keyboard half, flat on the desk
const SCREEN = { height: 190, lean: -76 }; // the lid stands on the base's back edge, leaning back a little
const DOWN = 60; // the laptop sits a little low, so the lid has room above it
const ADDRESS = "visualcon.dev";
const KEY_MS = 85; // one key press while typing
const ENTER_MS = 350; // the pause before Enter goes down

// How far the typing has got: letters typed, then whether Enter has been pressed. Keyed by move, so it
// starts over each time the step is opened.
function useTyping(active: boolean) {
  const reduced = useReducedMotion();
  const [typed, setTyped] = useState(0);
  const [entered, setEntered] = useState(false);
  useEffect(() => {
    if (!active || reduced) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    for (let i = 1; i <= ADDRESS.length; i++) timers.push(setTimeout(() => setTyped(i), 300 + i * KEY_MS));
    timers.push(setTimeout(() => setEntered(true), 300 + ADDRESS.length * KEY_MS + ENTER_MS));
    return () => timers.forEach(clearTimeout);
  }, [active, reduced]);
  // With reduced motion there's no typing to watch: the address is simply there.
  if (active && reduced) return { typed: ADDRESS, entered: true };
  return { typed: ADDRESS.slice(0, typed), entered };
}

function Keyboard({ enterDown }: { enterDown: boolean }) {
  const rows = [12, 12, 11, 10];
  return (
    <div className="absolute inset-x-5 top-5 flex flex-col gap-[5px]">
      {rows.map((n, r) => (
        <div key={r} className="flex gap-[5px]">
          {Array.from({ length: n }, (_, k) => (
            <span key={k} className="h-[18px] flex-1 rounded-[3px] border border-ink/50 bg-paper" />
          ))}
          {r === 1 && (
            <span
              className={`h-[18px] w-11 rounded-[3px] border font-mono text-[7px] leading-[16px] transition-colors duration-150 ${
                enterDown ? "border-cobalt-bright bg-cobalt-bright text-white" : "border-ink bg-paper"
              }`}
            >
              &nbsp;enter
            </span>
          )}
          {r === 2 && <span className="h-[18px] w-8 rounded-[3px] border border-ink/50 bg-paper" />}
          {r === 3 && <span className="h-[18px] w-14 rounded-[3px] border border-ink/50 bg-paper" />}
        </div>
      ))}
      <div className="flex justify-center gap-[5px]">
        <span className="h-[18px] w-40 rounded-[3px] border border-ink/50 bg-paper" />
      </div>
      <span className="mx-auto mt-1 h-12 w-28 rounded-md border border-ink/50" />
    </div>
  );
}

// The browser on the laptop's screen.
function Browser({ typed, typing, entered }: { typed: string; typing: boolean; entered: boolean }) {
  return (
    <div className="absolute inset-3 flex flex-col overflow-hidden rounded-md border-[1.5px] border-ink bg-paper">
      <div className="flex items-center gap-1.5 border-b-[1.5px] border-ink px-2.5 py-2">
        <span className="size-2 rounded-full bg-signal" />
        <span className="size-2 rounded-full bg-warning" />
        <span className="size-2 rounded-full bg-terminal" />
        <span className="ml-2 flex h-6 min-w-0 flex-1 items-center rounded-full border-[1.5px] border-ink px-2.5 font-mono text-[11px]">
          {typed ? <span className="font-bold">{typed}</span> : <span className="text-ink-muted">Search or type a URL</span>}
          {!entered && <span className={`ml-px h-3.5 w-[1.5px] bg-ink ${typing ? "" : "vc-blink"}`} />}
        </span>
      </div>
      <div className="relative flex flex-1 flex-col items-center justify-center gap-1 font-mono">
        {entered && (
          <m.span
            className="absolute left-0 top-0 h-[3px] bg-cobalt-bright"
            initial={{ width: "0%" }}
            animate={{ width: "35%" }}
            transition={{ duration: 1.2, ease: "easeOut" }}
          />
        )}
        <span className="text-[13px] font-bold text-ink/30">{entered ? "Loading…" : "New Tab"}</span>
        {entered && <span className="text-[9px] text-ink-muted">looking up {ADDRESS}</span>}
      </div>
    </div>
  );
}

export function LaptopScene({ move }: { move: TripMoveId }) {
  const lens = useLens();
  const typingStep = move === "type";
  const { typed, entered } = useTyping(typingStep);
  const typing = typingStep && !entered && typed.length > 0;
  const { ref, width, measured } = useElementWidth<HTMLDivElement>(EXTENT.width);
  const { turn, handlers } = useTurntable({ limit: 25 });
  const rotateZ = useTransform(turn, (t) => ISO_TILT.z + t);
  const scale = Math.min(MAX_SCALE, width / EXTENT.width);

  // The cube waits on the desk, in front of the laptop's right-hand corner.
  const cubeX = useTransform(turn, (t) => project(BASE.width / 2 + 40, 40, 0, t).x);
  const cubeY = useTransform(turn, (t) => project(BASE.width / 2 + 40, 40, 0, t).y + DOWN);
  // It speaks once there's something to say: at the start, and again once Enter is down.
  const says = typingStep ? (entered ? TRIP_MOVES.type.says[lens] : null) : TRIP_MOVES.what.says[lens];

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={ref}
        role="img"
        aria-label={
          typingStep
            ? `A laptop with a browser open. The address ${ADDRESS} is typed in and Enter is pressed.`
            : "A laptop with a browser open on a new tab, waiting for an address."
        }
        className={`relative touch-pan-y overflow-hidden rounded-md transition-opacity duration-200 ${measured ? "" : "opacity-0"}`}
        style={{ height: tripFrameHeight }}
        {...handlers}
      >
        <div
          className="pointer-events-none absolute left-0 top-0"
          style={{ transform: `translate(${width / 2}px, ${EXTENT.top * scale}px) scale(${scale})`, transformOrigin: "0 0" }}
        >
          <m.div
            className="absolute"
            style={{
              width: BASE.width,
              height: BASE.height,
              left: -BASE.width / 2,
              top: -BASE.height / 2 + DOWN,
              transformStyle: "preserve-3d",
              rotateX: ISO_TILT.x,
              rotateZ,
            }}
          >
            {/* Its shadow on the desk, cast a little to the right. */}
            <div className="absolute inset-0 rounded-md bg-black/15" style={{ transform: "translate(12px, 16px)" }} />
            {/* The keyboard half: a solid slab, with the lid's notch on the front and two ports on the side. */}
            <Box
              depth={BASE.thick}
              tint
              rounded="rounded-md"
              front={<span className="absolute left-1/2 top-0 h-[3px] w-14 -translate-x-1/2 rounded-b-sm bg-paper/50" />}
              side={
                <>
                  <span className="absolute left-[2px] top-6 h-4 w-[3px] rounded-[1px] bg-ink/60" />
                  <span className="absolute left-[2px] top-12 h-4 w-[3px] rounded-[1px] bg-ink/60" />
                  <span className="absolute left-[2px] top-[72px] size-[3px] rounded-full bg-ink/60" />
                </>
              }
            >
              <Keyboard enterDown={entered} />
            </Box>
            {/* The lid, standing on the back edge. Its back is the dark shell; its front is the screen. */}
            <div
              className="absolute left-0"
              style={{
                top: -SCREEN.height,
                width: BASE.width,
                height: SCREEN.height,
                transformOrigin: "50% 100%",
                transform: `translateZ(${BASE.thick}px) rotateX(${SCREEN.lean}deg)`,
                transformStyle: "preserve-3d",
              }}
            >
              <div className="absolute inset-0 rounded-md bg-slab" style={{ transform: "translateZ(-5px)" }} />
              <div className="absolute inset-0 overflow-hidden rounded-md border-[1.5px] border-ink bg-tray">
                {/* The camera in the bezel. */}
                <span className="absolute left-1/2 top-1 size-1 -translate-x-1/2 rounded-full bg-ink/50" />
                <Browser typed={typed} typing={typing} entered={entered} />
              </div>
            </div>
          </m.div>

          <m.div className="pointer-events-none absolute left-0 top-0" style={{ x: cubeX, y: cubeY }}>
            <div className="flex -translate-x-1/2 -translate-y-full flex-col items-center">
              {says && (
                <m.span
                  key={says}
                  className="relative mb-1.5 whitespace-nowrap rounded-md border-[1.5px] border-ink bg-paper px-2 py-0.5 font-mono text-[11px]"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  {says}
                  <span aria-hidden className="absolute -bottom-[6px] left-1/2 size-2.5 -translate-x-1/2 rotate-45 border-b-[1.5px] border-r-[1.5px] border-ink bg-paper" />
                </m.span>
              )}
              <div className="vc-hop">
                <CourierCube />
              </div>
            </div>
          </m.div>
        </div>
      </div>
    </MotionConfig>
  );
}
