"use client";

import { motion } from "motion/react";
import { SLAB_DEPTH } from "./iso";

type SlabProps = {
  inset?: number;
  children?: React.ReactNode;
  tint?: boolean; // tray colour instead of paper
  active?: boolean; // selected for inspection
  dim?: boolean; // another part is selected
  pulse?: number; // changes each time an edit re-runs this part; 0 = never
  onClick?: () => void;
};

// One flat part of an isometric model: a face with a dark underside offset below it, read as thickness.
export function Slab({ inset = 0, children, tint = false, active = false, dim = false, pulse = 0, onClick }: SlabProps) {
  const border = active ? "border-cobalt-bright outline-2 outline-cobalt-bright" : dim ? "border-ink/25" : "border-ink";

  return (
    <>
      <div
        className={`absolute rounded-md transition-colors duration-300 ${dim ? "bg-tray" : "bg-slab"}`}
        style={{ inset, transform: `translateZ(${-SLAB_DEPTH}px)` }}
      />
      <div
        onClick={onClick}
        className={`absolute overflow-hidden rounded-md border-[1.5px] transition-colors duration-300 ${border} ${
          tint ? "bg-tray" : "bg-paper"
        } ${onClick ? "cursor-pointer" : ""}`}
        style={{ inset }}
      >
        {children}
        {/* Dimmed parts stay opaque (a paper veil, not opacity) so parts behind never show through. */}
        <div
          className={`pointer-events-none absolute inset-0 bg-paper transition-opacity duration-300 ${dim ? "opacity-75" : "opacity-0"}`}
        />
        {/* Re-run flash: keyed on the edit count so every edit restarts it. */}
        {pulse > 0 && (
          <motion.div
            key={pulse}
            className="pointer-events-none absolute inset-0 rounded-md border-[3px] border-cobalt-bright bg-cobalt-bright/10"
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
          />
        )}
      </div>
    </>
  );
}
