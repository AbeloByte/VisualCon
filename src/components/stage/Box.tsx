"use client";

import { m } from "motion/react";
import { SLAB_DEPTH } from "./iso";

type BoxProps = {
  depth?: number; // how tall the box stands off the floor
  children?: React.ReactNode; // drawn on the top face
  front?: React.ReactNode; // drawn on the wall facing down-right on screen; text on it reads upright
  side?: React.ReactNode; // drawn on the wall facing down-left; its x axis runs up the wall
  tint?: boolean; // tray colour on top instead of paper
  active?: boolean;
  dim?: boolean;
  rounded?: string;
  pulse?: number; // changes each time an edit re-runs this part; 0 = never
  onClick?: () => void; // clicking the top face
};

// A solid part of an isometric model: a top face and the two walls the camera can see, as real CSS 3D
// planes. The parent must be `absolute` with a size and `transform-style: preserve-3d`.
// Under the isometric camera (and any turntable angle short of 45°) only the +y and -x walls face the viewer.
// The front wall is dark, the side wall mid-grey, the top paper: three flat tones, so the shape reads as a
// lit object without gradients.
export function Box({
  depth = SLAB_DEPTH, children, front, side, tint = false, active = false, dim = false, rounded = "rounded-[3px]", pulse = 0, onClick,
}: BoxProps) {
  const edge = dim ? "border-ink/25" : "border-ink";
  return (
    <>
      <div
        className={`absolute left-0 w-full origin-top overflow-hidden border-[1.5px] transition-colors duration-300 ${edge} ${dim ? "bg-tray" : "bg-slab"}`}
        style={{ top: "100%", height: depth, transform: `translateZ(${depth}px) rotateX(-90deg)` }}
      >
        {!dim && front}
      </div>
      <div
        className={`absolute top-0 h-full origin-right overflow-hidden border-[1.5px] transition-colors duration-300 ${edge} ${dim ? "bg-tray" : "bg-wall"}`}
        style={{ left: -depth, width: depth, transform: `translateZ(${depth}px) rotateY(-90deg)` }}
      >
        {!dim && side}
      </div>
      <div
        onClick={onClick}
        className={`absolute inset-0 overflow-hidden border-[1.5px] transition-colors duration-300 ${rounded} ${
          active ? "border-cobalt-bright outline-2 outline-cobalt-bright" : edge
        } ${tint ? "bg-tray" : "bg-paper"} ${onClick ? "cursor-pointer" : ""}`}
        style={{ transform: `translateZ(${depth}px)` }}
      >
        {children}
        <Veil dim={dim} />
        {/* Re-run flash: keyed on the edit count so every edit restarts it. */}
        {pulse > 0 && (
          <m.div
            key={pulse}
            className="pointer-events-none absolute inset-0 border-[3px] border-cobalt-bright bg-cobalt-bright/10"
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
          />
        )}
      </div>
    </>
  );
}

// Dimmed parts stay opaque (a paper veil, not opacity), so parts behind never show through.
export function Veil({ dim }: { dim: boolean }) {
  return <div className={`pointer-events-none absolute inset-0 bg-paper transition-opacity duration-300 ${dim ? "opacity-75" : "opacity-0"}`} />;
}

// A screw head in each corner of a tray.
export function Screws() {
  return ["left-2 top-2", "right-2 top-2", "left-2 bottom-2", "right-2 bottom-2"].map((corner) => (
    <span key={corner} className={`absolute ${corner} grid size-2.5 place-items-center rounded-full border border-ink/50`}>
      <span className="h-px w-1.5 rotate-45 bg-ink/50" />
    </span>
  ));
}
