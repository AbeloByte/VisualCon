"use client";

import { m, MotionConfig, useTransform } from "motion/react";
import { BenchSwitch } from "@/components/stage/BenchSwitch";
import { ISO_TILT, stageSpring } from "@/components/stage/iso";
import { LayerLabels } from "@/components/stage/LayerLabels";
import { Slab } from "@/components/stage/Slab";
import { useElementWidth } from "@/components/stage/useElementWidth";
import { useTurntable } from "@/components/stage/useTurntable";
import { frameHeightCss, placeStage, type StageModel } from "@/lib/stagePlacement";
import { useBench } from "@/store/BenchProvider";
import { useLens } from "@/store/settings";
import { boxSizes, formatSize, hasLayer, LAYER_IDS, thicknessOf, type BoxLayerId, type Size } from "./box";
import { boxModel, CARD } from "./content";
import { layerLabel } from "./layers";

// Fig. 03: one element's four boxes as flat rings. Collapsed they nest into the familiar diagram;
// exploded, each box lifts off the one below it, margin at the bottom and content on top.

const GAP = { collapsed: 7, exploded: 70 };
const DROP = 120; // how far above its spot a box waits before its step adds it
const TRAY = { inset: -22, z: -18 };
const UNIT = 100; // every bar is a UNIT square, stretched into place with transforms only
const LINE = 1.5; // outline thickness

// Everything is laid out on the finished card's margin box, so the stage never rescales between steps.
const FLOOR = boxSizes(CARD).margin;

// Measured footprint of the exploded model and its labels, from the stage centre.
const MODEL: StageModel = {
  extent: { left: 200, top: 260, width: 540, height: 390 },
  collapsed: { top: 100, bottom: 112 },
};

type Bar = { x: number; y: number; width: number; height: number };

// The four sides of a w×h frame, t thick, centred on the origin. Sides don't overlap, so tints stay even.
function sides({ width: w, height: h }: Size, t: number): Bar[] {
  return [
    { x: 0, y: -(h - t) / 2, width: w, height: t },
    { x: 0, y: (h - t) / 2, width: w, height: t },
    { x: -(w - t) / 2, y: 0, width: t, height: Math.max(0, h - 2 * t) },
    { x: (w - t) / 2, y: 0, width: t, height: Math.max(0, h - 2 * t) },
  ];
}

// A UNIT square moved and stretched into one bar. Stretching a plain fill along its length keeps it crisp.
function BarPiece({ bar, className }: { bar: Bar; className: string }) {
  return (
    <m.div
      className={`absolute ${className}`}
      style={{ width: UNIT, height: UNIT, left: -UNIT / 2, top: -UNIT / 2 }}
      initial={false}
      animate={{ x: bar.x, y: bar.y, scaleX: bar.width / UNIT, scaleY: bar.height / UNIT }}
      transition={stageSpring}
    />
  );
}

const STYLE: Record<BoxLayerId, { fill: string; line: string }> = {
  margin: { fill: "bg-warning/15", line: "bg-warning" },
  border: { fill: "bg-ink", line: "bg-ink" },
  padding: { fill: "bg-terminal/20", line: "bg-ink" },
  content: { fill: "bg-cobalt/15", line: "bg-ink" },
};

// One box: a ring (or, for content, a solid face) with an outline round its outer and inner edges.
function BoxFace({ id, outer, thickness }: { id: BoxLayerId; outer: Size; thickness: number }) {
  const { fill, line } = STYLE[id];
  const inner = { width: Math.max(0, outer.width - 2 * thickness), height: Math.max(0, outer.height - 2 * thickness) };
  const fills = id === "content" ? [{ x: 0, y: 0, ...outer }] : sides(outer, thickness);
  const outlines = id === "content" ? sides(outer, LINE) : [...sides(outer, LINE), ...sides(inner, LINE)];
  return (
    <>
      {fills.map((bar, i) => (
        <BarPiece key={`f${i}`} bar={bar} className={fill} />
      ))}
      {outlines.map((bar, i) => (
        <BarPiece key={`l${i}`} bar={bar} className={line} />
      ))}
    </>
  );
}

export function BoxStage() {
  const lens = useLens();
  const exploded = useBench((s) => s.exploded);
  const { spec } = boxModel.steps[useBench((s) => s.buildStep)];
  const toggleExploded = useBench((s) => s.toggleExploded);
  const { ref: frameRef, width, measured } = useElementWidth<HTMLDivElement>(MODEL.extent.width);
  const { turn, handlers: turntable } = useTurntable();
  const rotateZ = useTransform(turn, (t) => ISO_TILT.z + t);

  const sizes = boxSizes(spec);
  const gap = exploded ? GAP.exploded : GAP.collapsed;
  const placement = placeStage(width, { exploded, onScreen: false, cardBeside: false }, MODEL);
  const built = (i: number) => hasLayer(spec, LAYER_IDS[i]);
  const staggerDelay = (i: number) => (exploded ? i : LAYER_IDS.length - 1 - i) * 0.04;

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={frameRef}
        className={`relative touch-pan-y overflow-hidden rounded-md transition-opacity duration-200 ${measured ? "" : "opacity-0"}`} // sideways drags turn the model; vertical ones still scroll
        style={{ height: frameHeightCss(MODEL) }}
        {...turntable}
      >
        <BenchSwitch model="box model" exploded={exploded} turnable onToggle={toggleExploded} />
        <m.div
          className="pointer-events-none absolute left-0 top-0"
          initial={false}
          animate={{ x: placement.x, y: placement.y, scale: placement.scale }}
          transition={stageSpring}
        >
          <m.div
            className="absolute"
            role="img"
            aria-label={`Box model: content ${formatSize(sizes.content)}, box ${formatSize(sizes.border)}, footprint ${formatSize(sizes.margin)}`}
            style={{
              width: FLOOR.width,
              height: FLOOR.height,
              left: -FLOOR.width / 2,
              top: -FLOOR.height / 2,
              transformStyle: "preserve-3d",
              rotateX: ISO_TILT.x,
              rotateZ,
            }}
          >
            <div className="absolute" style={{ inset: TRAY.inset, transform: `translateZ(${TRAY.z}px)`, transformStyle: "preserve-3d" }}>
              <Slab tint />
            </div>

            {LAYER_IDS.map((id, i) => (
              <m.div
                key={id}
                className="absolute"
                style={{ left: FLOOR.width / 2, top: FLOOR.height / 2, transformStyle: "preserve-3d" }}
                initial={false}
                // A box not added yet waits above the stack, invisible, and drops into place when its step runs.
                animate={{ z: i * gap + (built(i) ? 0 : DROP), opacity: built(i) ? 1 : 0 }}
                transition={{ ...stageSpring, delay: staggerDelay(i) }}
              >
                <BoxFace id={id} outer={sizes[id]} thickness={thicknessOf(spec, id)} />
                {id === "content" && (
                  <span className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap font-mono text-xs font-bold text-cobalt">
                    {formatSize(sizes.content)}
                  </span>
                )}
              </m.div>
            ))}
          </m.div>

          <LayerLabels
            layers={LAYER_IDS.map((id) => ({ id, label: layerLabel(spec, id) }))}
            isBuilt={built}
            gap={gap}
            face={LAYER_IDS.map((id) => sizes[id])}
            turn={turn}
            showAll={exploded}
            hidden={false}
            activeId={null}
            lens={lens}
            onSelect={() => {}}
          />
        </m.div>
      </div>
    </MotionConfig>
  );
}
