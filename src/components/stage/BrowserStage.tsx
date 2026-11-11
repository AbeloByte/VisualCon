"use client";

import { motion, MotionConfig } from "motion/react";
import { useBench } from "@/store/bench";
import { CssomArt, DomArt, LayoutArt, NetworkArt, PixelsArt } from "./BrowserLayers";

// Layer face size in px, before the isometric tilt.
const W = 260;
const H = 190;
const SLAB = 5; // visible thickness of each layer
const GAP_COLLAPSED = 7;
const GAP_EXPLODED = 84;

// Isometric camera: tilt the floor back 60°, turn it 45°.
const ISO = "rotateX(60deg) rotateZ(-45deg)";
const SIN60 = Math.sin(Math.PI / 3);
const COS60 = 0.5;

// Screen position of each face's right-hand corner (where its label pins on), relative to the stage centre.
const CORNER_X = (Math.SQRT1_2 * (W + H)) / 2;
const CORNER_Y = ((Math.SQRT1_2 * (H - W)) / 2) * COS60;

const layers = [
  { id: "network", label: "HTML bytes", Art: NetworkArt },
  { id: "dom", label: "DOM", Art: DomArt },
  { id: "cssom", label: "CSSOM", Art: CssomArt },
  { id: "layout", label: "Render tree", Art: LayoutArt },
  { id: "pixels", label: "Pixels", Art: PixelsArt },
];

const spring = { type: "spring", bounce: 0, duration: 0.7 } as const;

function Slab({ inset = 0, children, tint = false }: { inset?: number; children?: React.ReactNode; tint?: boolean }) {
  return (
    <>
      {/* underside, offset down to read as the slab's edge */}
      <div className="absolute rounded-md bg-slab" style={{ inset, transform: `translateZ(${-SLAB}px)` }} />
      <div
        className={`absolute overflow-hidden rounded-md border-[1.5px] border-ink ${tint ? "bg-tray" : "bg-paper"}`}
        style={{ inset }}
      >
        {children}
      </div>
    </>
  );
}

export function BrowserStage() {
  const exploded = useBench((s) => s.exploded);
  const gap = exploded ? GAP_EXPLODED : GAP_COLLAPSED;

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative h-[400px] overflow-hidden rounded-md sm:h-[480px] lg:h-[540px]">
        {/* Stage centre; everything is positioned from this point. */}
        <div className="absolute left-[45%] top-[74%] origin-center scale-[0.62] sm:left-1/2 sm:scale-90 lg:scale-100">
          <div
            className="absolute"
            style={{ width: W, height: H, left: -W / 2, top: -H / 2, transform: ISO, transformStyle: "preserve-3d" }}
          >
            {/* Bench tray the browser sits on */}
            <div className="absolute" style={{ inset: -22, transform: "translateZ(-18px)", transformStyle: "preserve-3d" }}>
              <Slab tint />
            </div>

            {layers.map(({ id, Art }, i) => (
              <motion.div
                key={id}
                className="absolute inset-0"
                style={{ transformStyle: "preserve-3d" }}
                initial={false}
                animate={{ z: i * gap }}
                transition={{ ...spring, delay: (exploded ? i : layers.length - 1 - i) * 0.04 }}
              >
                <Slab>
                  <Art />
                </Slab>
              </motion.div>
            ))}
          </div>

          {/* Leader-line labels: flat 2D overlay that rides up with each layer. */}
          {layers.map(({ id, label }, i) => (
            <motion.div
              key={id}
              className="pointer-events-none absolute flex items-center"
              style={{ left: CORNER_X, top: CORNER_Y }}
              initial={false}
              animate={{
                y: -i * gap * SIN60,
                opacity: exploded || i === layers.length - 1 ? 1 : 0,
              }}
              transition={{ ...spring, delay: (exploded ? i : layers.length - 1 - i) * 0.04 }}
            >
              <span className="block h-[1.5px] w-8 -translate-y-1/2 bg-ink" />
              <span className="-translate-y-1/2 whitespace-nowrap rounded-full border-[1.5px] border-ink bg-paper px-2 py-0.5 font-mono text-[10px] uppercase">
                {label}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </MotionConfig>
  );
}
