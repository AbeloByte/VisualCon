"use client";

import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import type { Lensed } from "@/content/figures";
import type { Lens } from "@/store/bench";

export type StageLayer = {
  id: string;
  Art: () => React.ReactNode;
  label: Lensed;
  title: Lensed;
  about: Lensed;
  fact: string;
};

// Layer art is drawn for a 260×190 face; the card shows it flat and a little larger.
const ART_W = 260;
const ART_H = 190;
const CARD_ART_W = 280;
const ART_SCALE = CARD_ART_W / ART_W;

// The inspected layer, pulled out of the isometric stack and laid flat facing the reader.
export function LayerCard({
  layer,
  index,
  total,
  onClose,
  onStep,
  beside,
  lens,
}: {
  lens: Lens;
  beside: boolean; // float over the stage's left side; otherwise sit below it
  layer: StageLayer;
  index: number;
  total: number;
  onClose: () => void;
  onStep: (dir: 1 | -1) => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const cardRef = useRef<HTMLElement>(null);
  const { Art } = layer;

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
    // Below the stage, the card can open off-screen: bring it into view.
    if (!beside) cardRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [beside]);

  return (
    <motion.section
      ref={cardRef}
      role="dialog"
      aria-label={`${layer.label[lens]} layer`}
      className={`rounded-md border-[1.5px] border-ink bg-paper p-4 ${
        beside ? "absolute left-4 top-4 w-[314px]" : "relative mt-3 w-full"
      }`}
      initial={{ opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.98 }}
      transition={{ type: "spring", bounce: 0, duration: 0.4 }}
    >
      <header className="flex items-start justify-between gap-2">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
            Layer {index + 1}/{total}
          </p>
          <p className="font-mono text-sm font-bold uppercase text-cobalt-bright">
            {layer.label[lens]}
            {/* Vibe still names the real part, so the metaphor always maps back to the term. */}
            {lens === "vibe" && <span className="ml-2 font-normal text-ink-muted">= {layer.label.code}</span>}
          </p>
        </div>
        <button
          ref={closeRef}
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="grid size-7 place-items-center rounded-full border-[1.5px] border-ink font-mono text-xs hover:bg-ink hover:text-paper"
        >
          ✕
        </button>
      </header>

      {/* Same artwork as the stage face, laid flat. Keyed so it re-mounts (and fades) on each step. */}
      <motion.div
        key={layer.id}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.25 }}
        className="relative mt-3 overflow-hidden rounded-md border-[1.5px] border-cobalt-bright bg-paper"
        style={{ width: CARD_ART_W, height: ART_H * ART_SCALE, maxWidth: "100%" }}
      >
        <div className="absolute left-0 top-0 origin-top-left" style={{ width: ART_W, height: ART_H, transform: `scale(${ART_SCALE})` }}>
          <Art />
        </div>
      </motion.div>

      <h3 className="mt-3 text-base font-semibold">{layer.title[lens]}</h3>
      <p className="mt-1 text-sm leading-relaxed">{layer.about[lens]}</p>
      <p className="mt-2 inline-block rounded-full border-[1.5px] border-ink px-2 py-0.5 font-mono text-[10px] uppercase">
        {layer.fact}
      </p>

      <footer className="mt-4 flex justify-between">
        <button
          type="button"
          onClick={() => onStep(-1)}
          className="rounded-full border-[1.5px] border-ink px-3 py-1 font-mono text-xs hover:bg-ink hover:text-paper"
        >
          ← Down a layer
        </button>
        <button
          type="button"
          onClick={() => onStep(1)}
          className="rounded-full border-[1.5px] border-ink px-3 py-1 font-mono text-xs hover:bg-ink hover:text-paper"
        >
          Up a layer →
        </button>
      </footer>
    </motion.section>
  );
}
