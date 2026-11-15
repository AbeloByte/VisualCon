"use client";

import { AnimatePresence, m, MotionConfig } from "motion/react";
import { BenchSwitch } from "@/components/stage/BenchSwitch";
import { Box, Screws } from "@/components/stage/Box";
import { FACE, ISO_TILT, SLAB_DEPTH, stageSpring } from "@/components/stage/iso";
import { LayerCard } from "@/components/stage/LayerCard";
import { LayerLabels } from "@/components/stage/LayerLabels";
import { MonitorHousing, monitorFor } from "@/components/stage/MonitorHousing";
import { useElementWidth } from "@/components/stage/useElementWidth";
import { useTurntable } from "@/components/stage/useTurntable";
import { useInspection } from "@/components/stage/useInspection";
import { frameHeightCss, placeStage, type StageModel } from "@/lib/stagePlacement";
import { useBench } from "@/store/BenchProvider";
import { useLens } from "@/store/settings";
import { browserChassis } from "./content";
import { browserLayers as layers } from "./layers";
import { UrlRequest } from "./UrlRequest";

const GAP_COLLAPSED = 7;
const GAP_EXPLODED = 84;
const DROP = 120; // how far above its slot an unbuilt layer waits
const TRAY = { inset: -22, z: -18, depth: 8 };
// Each layer's colour tab on its front edge, so the collapsed stack can still be read from the side.
const TAB: Record<string, string> = { network: "bg-warning", dom: "bg-cobalt-bright", cssom: "bg-signal", layout: "bg-paper", pixels: "bg-terminal" };
// Exploded, dashed guide posts run up three corners: the layers are one stack, pulled apart.
const POSTS = [
  { left: 0, top: 0 },
  { left: 0, top: FACE.height },
  { left: FACE.width, top: FACE.height },
];
const WIDE_FRAME = 720; // below this frame width the inspect card drops under the stage

// Fig. 01's measured footprint, for fitting it into the frame.
const MODEL: StageModel = {
  extent: { left: 200, top: 385, width: 520, height: 505 },
  collapsed: { top: 103, bottom: 115 },
  monitor: monitorFor(FACE),
};

// Fig. 01: the browser as a stack of five layers on a bench tray.
export function BrowserStage() {
  const lens = useLens();
  const exploded = useBench((s) => s.exploded);
  const onScreen = useBench((s) => s.onScreen);
  const step = browserChassis.steps[useBench((s) => s.buildStep)];
  const activeLayerId = useBench((s) => s.activeLayerId);
  const setActiveLayer = useBench((s) => s.setActiveLayer);
  const pulse = useBench((s) => s.pulse);
  const toggleExploded = useBench((s) => s.toggleExploded);
  const { ref: frameRef, width, measured } = useElementWidth<HTMLDivElement>(MODEL.extent.width);
  const { turn, handlers: turntable } = useTurntable({ enabled: !onScreen });

  const built = step.layers;
  const gap = exploded && !onScreen ? GAP_EXPLODED : GAP_COLLAPSED;
  const activeIndex = layers.findIndex((l) => l.id === activeLayerId);
  const cardBeside = activeIndex >= 0 && width >= WIDE_FRAME;
  const placement = placeStage(width, { exploded, onScreen, cardBeside }, MODEL);
  // Layers lift in bottom-up when exploding and settle top-down when collapsing.
  const staggerDelay = (i: number) => (exploded ? i : layers.length - 1 - i) * 0.04;

  useInspection(activeIndex, built, setActiveLayer);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative">
        <div
          ref={frameRef}
          className={`relative touch-pan-y overflow-hidden rounded-md transition-opacity duration-200 ${measured ? "" : "opacity-0"}`} // sideways drags turn the model; vertical ones scroll
          style={{ height: frameHeightCss(MODEL) }}
          {...turntable}
        >
          {/* Empty bench space puts an inspected layer back, otherwise explodes or collapses the stack. */}
          <BenchSwitch
            model="browser"
            exploded={exploded}
            inspecting={activeIndex >= 0}
            disabled={onScreen}
            turnable
            onToggle={toggleExploded}
            onPutBack={() => setActiveLayer(null)}
          />

          {/* Stage centre; everything is positioned from this point. Only the layers themselves take clicks. */}
          <m.div
            className="pointer-events-none absolute left-0 top-0"
            initial={false}
            animate={{ x: placement.x, y: placement.y, scale: placement.scale }}
            transition={stageSpring}
          >
            <MonitorHousing screen={FACE} visible={onScreen} />

            {/* The isometric stage. On screen, the camera swings round to look straight at the page. */}
            <m.div
              className="absolute"
              style={{ width: FACE.width, height: FACE.height, left: -FACE.width / 2, top: -FACE.height / 2, transformStyle: "preserve-3d" }}
              initial={false}
              animate={{ rotateX: onScreen ? 0 : ISO_TILT.x, rotateZ: onScreen ? 0 : ISO_TILT.z }}
              transition={{ ...stageSpring, duration: 0.9 }}
            >
              {/* Turntable: an extra turn in the floor's own plane, on top of the isometric camera. */}
              <m.div className="absolute inset-0" style={{ rotateZ: turn, transformStyle: "preserve-3d" }}>
                <div
                  className={`absolute transition-opacity duration-300 ${onScreen ? "opacity-0" : ""}`}
                  style={{ inset: TRAY.inset, transform: `translateZ(${TRAY.z}px)`, transformStyle: "preserve-3d" }}
                >
                  <div className="absolute inset-0" style={{ transform: `translateZ(${-TRAY.depth}px)`, transformStyle: "preserve-3d" }}>
                    <Box depth={TRAY.depth} tint dim={activeIndex >= 0} rounded="rounded-md" front={<span className="absolute inset-x-6 top-1/2 h-px bg-paper/40" />}>
                      <Screws />
                      {/* The stack's shadow on the tray, cast a little to the right. */}
                      {built > 0 && <div className="absolute rounded-md bg-black/15" style={{ inset: -TRAY.inset, transform: "translate(8px, 11px)" }} />}
                    </Box>
                  </div>
                </div>

                {POSTS.map((post, k) => (
                  <div
                    key={k}
                    className={`absolute w-0 origin-top border-l-[1.5px] border-dashed border-ink/50 transition-opacity duration-300 ${
                      exploded && !onScreen && built > 1 && activeIndex < 0 ? "opacity-100 delay-300" : "opacity-0"
                    }`}
                    style={{ ...post, height: (built - 1) * GAP_EXPLODED, transform: `translateZ(${(built - 1) * GAP_EXPLODED}px) rotateX(-90deg)` }}
                  />
                ))}

                <UrlRequest sending={step.id === "type-url"} drop={DROP} />

                {layers.map(({ id, Art }, i) => (
                  <m.div
                    key={id}
                    className={`absolute inset-0 ${i < built && !onScreen ? "pointer-events-auto" : "pointer-events-none"}`}
                    style={{ transformStyle: "preserve-3d" }}
                    initial={false}
                    // Unbuilt layers wait above the stack, invisible, and drop into place when their step runs.
                    animate={{ z: i * gap + (i < built ? 0 : DROP), opacity: i < built ? 1 : 0 }}
                    transition={{ ...stageSpring, delay: staggerDelay(i) }}
                  >
                    {/* Sunk by its own thickness, so the top face sits exactly at the layer's height. */}
                    <div className="absolute inset-0" style={{ transform: `translateZ(${-SLAB_DEPTH}px)`, transformStyle: "preserve-3d" }}>
                      <Box
                        rounded="rounded-md"
                        active={id === activeLayerId}
                        dim={activeIndex >= 0 && id !== activeLayerId}
                        pulse={pulse.layers.includes(id) ? pulse.n : 0}
                        onClick={() => setActiveLayer(id)}
                        front={<span className={`absolute inset-y-0 left-3 w-7 ${TAB[id]}`} />}
                      >
                        <Art />
                      </Box>
                    </div>
                  </m.div>
                ))}
              </m.div>
            </m.div>

            <LayerLabels
              layers={layers}
              isBuilt={(i) => i < built}
              gap={gap}
              face={FACE}
              turn={turn}
              showAll={exploded}
              hidden={onScreen}
              activeId={activeLayerId}
              lens={lens}
              onSelect={setActiveLayer}
            />
          </m.div>
        </div>

        {/* Outside the clipped frame so a tall card can sit below the stage on phones. */}
        <AnimatePresence>
          {activeIndex >= 0 && (
            <LayerCard
              key="card"
              lens={lens}
              beside={cardBeside}
              layer={layers[activeIndex]}
              index={activeIndex}
              total={layers.length}
              onClose={() => setActiveLayer(null)}
              onStep={(dir) => setActiveLayer(layers[(activeIndex + dir + layers.length) % layers.length].id)}
            />
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
