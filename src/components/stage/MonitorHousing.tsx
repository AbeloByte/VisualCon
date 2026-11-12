"use client";

import { motion } from "motion/react";
import { stageSpring } from "./iso";

export const BEZEL = 14;
const NECK = { width: 34, height: 30 };
const BASE = { width: 120, height: 10 };

// Size of the housing round a screen of the given size, for stage placement maths.
export function monitorFor(screen: { width: number; height: number }) {
  return {
    width: screen.width + 2 * BEZEL,
    top: screen.height / 2 + BEZEL, // stage centre to the top of the bezel
    height: screen.height + 2 * BEZEL + NECK.height + BASE.height,
    maxScale: 2.4,
  };
}

// Flat monitor frame and stand drawn behind the page when it's viewed on screen.
export function MonitorHousing({ screen, visible }: { screen: { width: number; height: number }; visible: boolean }) {
  const monitor = monitorFor(screen);
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute"
      style={{ left: -monitor.width / 2, top: -monitor.top, width: monitor.width }}
      initial={false}
      animate={{ opacity: visible ? 1 : 0, scale: visible ? 1 : 0.92 }}
      transition={{ ...stageSpring, delay: visible ? 0.35 : 0 }}
    >
      <div className="rounded-xl bg-slab" style={{ height: screen.height + 2 * BEZEL }} />
      <div className="mx-auto bg-slab" style={{ width: NECK.width, height: NECK.height }} />
      <div className="mx-auto rounded-full bg-slab" style={{ width: BASE.width, height: BASE.height }} />
    </motion.div>
  );
}
