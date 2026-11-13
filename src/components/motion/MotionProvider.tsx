"use client";

import { LazyMotion } from "motion/react";

// Every animated element uses motion's light `m` components; the animation features they need load here,
// once, after the page is up, so they never hold up the first paint. `strict` stops anyone adding a full
// `motion.*` component by accident, which would pull the whole library back in.
const loadFeatures = () => import("./features").then((mod) => mod.default);

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      {children}
    </LazyMotion>
  );
}
