"use client";

import { motion } from "motion/react";
import type { Lens } from "@/content/types";
import { liftOnScreen, stageSpring } from "./iso";
import type { StageLayer } from "./types";

type LayerLabelsProps = {
  layers: StageLayer[];
  built: number; // how many layers (from the bottom) exist
  gap: number; // vertical spacing between layers, in model px
  corner: { x: number; y: number }; // where each face's leader line starts
  showAll: boolean; // exploded: label every built layer; otherwise only the top one
  hidden: boolean;
  activeId: string | null;
  lens: Lens;
  onSelect: (id: string | null) => void;
};

// Leader-line labels: a flat 2D overlay that rides up with each layer. Click one to inspect it.
export function LayerLabels({ layers, built, gap, corner, showAll, hidden, activeId, lens, onSelect }: LayerLabelsProps) {
  return layers.map(({ id, label }, i) => {
    const visible = !hidden && i < built && (showAll || i === built - 1);
    const active = id === activeId;
    return (
      <motion.div
        key={id}
        className="pointer-events-none absolute flex items-center"
        style={{ left: corner.x, top: corner.y }}
        initial={false}
        animate={{ y: -liftOnScreen(i * gap), opacity: visible ? 1 : 0 }}
        transition={{ ...stageSpring, delay: (showAll ? i : layers.length - 1 - i) * 0.04 }}
      >
        <span className={`block h-[1.5px] w-8 -translate-y-1/2 ${active ? "bg-cobalt-bright" : "bg-ink"}`} />
        <button
          type="button"
          tabIndex={visible ? 0 : -1}
          aria-pressed={active}
          onClick={() => onSelect(active ? null : id)}
          className={`-translate-y-1/2 whitespace-nowrap rounded-full border-[1.5px] px-2 py-0.5 font-mono text-[10px] uppercase transition-colors ${
            visible ? "pointer-events-auto" : ""
          } ${active ? "border-cobalt-bright bg-cobalt-bright text-white" : "border-ink bg-paper hover:bg-ink hover:text-paper"}`}
        >
          {label[lens]}
        </button>
      </motion.div>
    );
  });
}
