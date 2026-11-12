"use client";

import { useRef } from "react";
import { animate, useMotionValue, useReducedMotion } from "motion/react";

export const TURN = {
  limit: 35, // degrees either side of the isometric view
  perPixel: 0.35, // degrees of turn per pixel dragged
  threshold: 4, // px a press must travel before it counts as a drag rather than a click
  keyTurn: 25, // degrees an arrow key holds the model at
};
const springBack = { type: "spring", bounce: 0.25, duration: 0.8 } as const;

// Turntable: drag sideways (or hold ←/→) to swing the model round, let go and it swings back.
// The angle is a motion value, so turning updates one transform per frame and never re-renders React.
// With `enabled` false (e.g. while the page is shown on screen) the model stays put. A long, thin model
// reads badly turned far, so `limit` can be lowered from the default.
export function useTurntable({ enabled = true, limit = TURN.limit } = {}) {
  const clamp = (n: number) => Math.max(-limit, Math.min(limit, n));
  const keyTurn = Math.min(TURN.keyTurn, limit);
  const turn = useMotionValue(0);
  const reduced = useReducedMotion();
  const press = useRef<{ x: number; from: number; dragging: boolean } | null>(null);
  const swallowClick = useRef(false);

  const settle = () => (reduced ? turn.set(0) : animate(turn, 0, springBack));

  const handlers = {
    onPointerDown(e: React.PointerEvent) {
      swallowClick.current = false;
      if (e.button !== 0 || !enabled) return;
      turn.stop();
      press.current = { x: e.clientX, from: turn.get(), dragging: false };
    },
    onPointerMove(e: React.PointerEvent<HTMLElement>) {
      const p = press.current;
      if (!p) return;
      const dx = e.clientX - p.x;
      if (!p.dragging) {
        if (Math.abs(dx) < TURN.threshold) return;
        // Only now take over the pointer, so a plain click still lands on what was clicked.
        p.dragging = true;
        e.currentTarget.setPointerCapture(e.pointerId);
      }
      turn.set(clamp(p.from + dx * TURN.perPixel));
    },
    onPointerUp() {
      if (press.current?.dragging) {
        swallowClick.current = true; // the release of a drag isn't a click
        settle();
      }
      press.current = null;
    },
    onPointerCancel() {
      // The browser took the gesture (e.g. a vertical scroll on a phone).
      if (press.current?.dragging) settle();
      press.current = null;
    },
    onClickCapture(e: React.MouseEvent) {
      if (!swallowClick.current) return;
      swallowClick.current = false;
      e.stopPropagation();
      e.preventDefault();
    },
    onKeyDown(e: React.KeyboardEvent) {
      const dir = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
      if (!dir || !enabled) return;
      e.preventDefault();
      if (reduced) turn.set(dir * keyTurn);
      else if (turn.get() !== dir * keyTurn && !e.repeat) animate(turn, dir * keyTurn, springBack);
    },
    onKeyUp(e: React.KeyboardEvent) {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") settle();
    },
  };

  return { turn, handlers };
}
