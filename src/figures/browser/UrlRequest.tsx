"use client";

import { motion } from "motion/react";
import { Slab } from "@/components/stage/Slab";
import { FACE, stageSpring } from "@/components/stage/iso";
import { UrlBarArt } from "./art";

const BAR_HEIGHT = 56;
const PACKET = 16;

// "Type URL": nothing has downloaded yet, so the bench shows the request leaving instead.
// Lives inside the isometric stage; `drop` is how far above the tray it waits when hidden.
export function UrlRequest({ sending, drop }: { sending: boolean; drop: number }) {
  return (
    <>
      <motion.div
        className="pointer-events-none absolute"
        style={{ left: 0, width: FACE.width, top: (FACE.height - BAR_HEIGHT) / 2, height: BAR_HEIGHT, transformStyle: "preserve-3d" }}
        initial={false}
        animate={{ z: sending ? 0 : drop, opacity: sending ? 1 : 0 }}
        transition={stageSpring}
      >
        <Slab>
          <UrlBarArt />
        </Slab>
      </motion.div>
      {sending && (
        <motion.div
          className="pointer-events-none absolute rounded-sm border-[1.5px] border-ink bg-warning"
          style={{ left: (FACE.width - PACKET) / 2, top: (FACE.height - PACKET) / 2, width: PACKET, height: PACKET }}
          initial={{ z: 8, opacity: 0 }}
          // The GET request travelling up and away to the server.
          animate={{ z: [8, 90, 170], opacity: [0, 1, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut", repeatDelay: 0.3 }}
        />
      )}
    </>
  );
}
