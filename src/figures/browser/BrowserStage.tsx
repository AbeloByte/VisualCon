"use client";

import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { FACE, ISO_TILT, rightCorner, stageSpring } from "@/components/stage/iso";
import { LayerCard } from "@/components/stage/LayerCard";
import { LayerLabels } from "@/components/stage/LayerLabels";
import { MonitorHousing, monitorFor } from "@/components/stage/MonitorHousing";
import { Slab } from "@/components/stage/Slab";
import { useElementWidth } from "@/components/stage/useElementWidth";
import { useInspection } from "@/components/stage/useInspection";
import { placeStage, type StageModel } from "@/lib/stagePlacement";
import { useBench } from "@/store/BenchProvider";
import { useLens } from "@/store/settings";
import { browserChassis } from "./content";
import { browserLayers as layers } from "./layers";
import { UrlRequest } from "./UrlRequest";

const GAP_COLLAPSED = 7;
const GAP_EXPLODED = 84;
const DROP = 120; // how far above its slot an unbuilt layer waits
const TRAY = { inset: -22, z: -18 };
const WIDE_FRAME = 720; // below this frame width the inspect card drops under the stage
const CORNER = rightCorner(FACE.width, FACE.height);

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
  const { ref: frameRef, width } = useElementWidth<HTMLDivElement>(MODEL.extent.width);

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
          className="relative overflow-hidden rounded-md"
          style={{ height: placement.frameHeight }}
          // Clicking empty bench space puts the inspected layer back.
          onClick={(e) => e.target === e.currentTarget && setActiveLayer(null)}
        >
          {/* Stage centre; everything is positioned from this point. */}
          <motion.div
            className="absolute left-0 top-0"
            initial={false}
            animate={{ x: placement.x, y: placement.y, scale: placement.scale }}
            transition={stageSpring}
          >
            <MonitorHousing screen={FACE} visible={onScreen} />

            {/* The isometric stage. On screen, the camera swings round to look straight at the page. */}
            <motion.div
              className="absolute"
              style={{ width: FACE.width, height: FACE.height, left: -FACE.width / 2, top: -FACE.height / 2, transformStyle: "preserve-3d" }}
              initial={false}
              animate={{ rotateX: onScreen ? 0 : ISO_TILT.x, rotateZ: onScreen ? 0 : ISO_TILT.z }}
              transition={{ ...stageSpring, duration: 0.9 }}
            >
              <div
                className={`absolute transition-opacity duration-300 ${onScreen ? "opacity-0" : ""}`}
                style={{ inset: TRAY.inset, transform: `translateZ(${TRAY.z}px)`, transformStyle: "preserve-3d" }}
              >
                <Slab tint dim={activeIndex >= 0} />
              </div>

              <UrlRequest sending={step.id === "type-url"} drop={DROP} />

              {layers.map(({ id, Art }, i) => (
                <motion.div
                  key={id}
                  className={`absolute inset-0 ${i < built && !onScreen ? "" : "pointer-events-none"}`}
                  style={{ transformStyle: "preserve-3d" }}
                  initial={false}
                  // Unbuilt layers wait above the stack, invisible, and drop into place when their step runs.
                  animate={{ z: i * gap + (i < built ? 0 : DROP), opacity: i < built ? 1 : 0 }}
                  transition={{ ...stageSpring, delay: staggerDelay(i) }}
                >
                  <Slab
                    active={id === activeLayerId}
                    dim={activeIndex >= 0 && id !== activeLayerId}
                    pulse={pulse.layers.includes(id) ? pulse.n : 0}
                    onClick={() => setActiveLayer(id)}
                  >
                    <Art />
                  </Slab>
                </motion.div>
              ))}
            </motion.div>

            <LayerLabels
              layers={layers}
              built={built}
              gap={gap}
              corner={CORNER}
              showAll={exploded}
              hidden={onScreen}
              activeId={activeLayerId}
              lens={lens}
              onSelect={setActiveLayer}
            />
          </motion.div>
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
