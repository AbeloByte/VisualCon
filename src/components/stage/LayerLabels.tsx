"use client";

import { useEffect } from "react";
import { motion, useMotionValue, type MotionValue } from "motion/react";
import type { Lens, Lensed } from "@/content/types";
import { liftOnScreen, rightCorner, stageSpring } from "./iso";
import type { StageLayer } from "./types";

type Size = { width: number; height: number };

type LayerLabelsProps = {
  layers: Pick<StageLayer, "id" | "label">[]; // bottom to top
  isBuilt: (index: number) => boolean; // whether that layer exists yet
  gap: number; // vertical spacing between layers, in model px
  face: Size | Size[]; // each layer's face, whose right corner the leader line starts from: one for all, or one each
  turn?: MotionValue<number>; // turntable angle, if the model can be turned; labels follow it
  showAll: boolean; // exploded: label every built layer; otherwise only the top one
  hidden: boolean;
  activeId: string | null;
  lens: Lens;
  onSelect: (id: string | null) => void;
};

// Leader-line labels: a flat 2D overlay that rides up with each layer. Click one to inspect it.
export function LayerLabels({ layers, isBuilt, gap, face, turn, showAll, hidden, activeId, lens, onSelect }: LayerLabelsProps) {
  const topBuilt = layers.findLastIndex((_, i) => isBuilt(i));
  return layers.map(({ id, label }, i) => (
    <Pin
      key={id}
      label={label[lens]}
      face={Array.isArray(face) ? face[i] : face}
      lift={liftOnScreen(i * gap)}
      turn={turn}
      visible={!hidden && isBuilt(i) && (showAll || i === topBuilt)}
      active={id === activeId}
      delay={(showAll ? i : layers.length - 1 - i) * 0.04}
      onClick={() => onSelect(id === activeId ? null : id)}
    />
  ));
}

type PinProps = {
  label: Lensed[Lens];
  face: Size;
  lift: number;
  turn?: MotionValue<number>;
  visible: boolean;
  active: boolean;
  delay: number;
  onClick: () => void;
};

function Pin({ label, face, lift, turn, visible, active, delay, onClick }: PinProps) {
  const home = rightCorner(face.width, face.height);
  const swing = useTurnOffset(face, turn);

  return (
    // Outer: follows the turntable frame by frame. Inner: springs between steps and views.
    <motion.div className="pointer-events-none absolute left-0 top-0" style={swing}>
      <motion.div
        className="flex items-center"
        initial={false}
        animate={{ x: home.x, y: home.y - lift, opacity: visible ? 1 : 0 }}
        transition={{ ...stageSpring, delay }}
      >
        <span className={`block h-[1.5px] w-8 -translate-y-1/2 ${active ? "bg-cobalt-bright" : "bg-ink"}`} />
        <button
          type="button"
          tabIndex={visible ? 0 : -1}
          aria-pressed={active}
          onClick={onClick}
          className={`-translate-y-1/2 whitespace-nowrap rounded-full border-[1.5px] px-2 py-0.5 font-mono text-[10px] uppercase transition-colors ${
            visible ? "pointer-events-auto" : ""
          } ${active ? "border-cobalt-bright bg-cobalt-bright text-white" : "border-ink bg-paper hover:bg-ink hover:text-paper"}`}
        >
          {label}
        </button>
      </motion.div>
    </motion.div>
  );
}

// How far a face's right corner has moved from home with the model turned. Written straight to motion
// values on every change of the angle, so a drag never re-renders the labels.
function useTurnOffset(face: Size, turn?: MotionValue<number>) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  useEffect(() => {
    if (!turn) return;
    const home = rightCorner(face.width, face.height);
    const follow = (angle: number) => {
      const at = rightCorner(face.width, face.height, angle);
      x.set(at.x - home.x);
      y.set(at.y - home.y);
    };
    follow(turn.get());
    return turn.on("change", follow);
  }, [turn, face.width, face.height, x, y]);
  return { x, y };
}
