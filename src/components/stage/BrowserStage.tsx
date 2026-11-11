"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { browserChassis } from "@/content/figures";
import { useBench } from "@/store/bench";
import { CssomArt, DomArt, LayoutArt, NetworkArt, PixelsArt, UrlBarArt } from "./BrowserLayers";
import { LayerCard, type StageLayer } from "./LayerCard";

// Layer face size in px, before the isometric tilt.
const W = 260;
const H = 190;
const SLAB = 5; // visible thickness of each layer
const GAP_COLLAPSED = 7;
const GAP_EXPLODED = 84;
const DROP = 120; // how far above its slot an unbuilt layer waits
const URL_BAR_H = 56;

// Monitor housing drawn round the page when it's viewed on screen (unscaled px).
const BEZEL = 14;
const NECK = { width: 34, height: 30 };
const BASE = { width: 120, height: 10 };
const MONITOR = {
  width: W + 2 * BEZEL,
  top: H / 2 + BEZEL, // stage centre to the top of the bezel
  height: H + 2 * BEZEL + NECK.height + BASE.height,
  maxScale: 2.4,
};

// Isometric camera: tilt the floor back 60°, turn it 45°.
const ISO_TILT = { x: 60, z: -45 };
const SIN60 = Math.sin(Math.PI / 3);
const COS60 = 0.5;

// Screen position of each face's right-hand corner (where its label pins on), relative to the stage centre.
const CORNER_X = (Math.SQRT1_2 * (W + H)) / 2;
const CORNER_Y = ((Math.SQRT1_2 * (H - W)) / 2) * COS60;

const layers: StageLayer[] = [
  {
    id: "network",
    Art: NetworkArt,
    label: { code: "HTML bytes", vibe: "Blueprints" },
    title: { code: "What arrived over the wire", vibe: "The plans arrive" },
    about: {
      code: "The server answers the URL with plain text: tags, attributes and content. Nothing is visible yet. This is the blueprint, still in transit.",
      vibe: "Before anything is built, the plans show up: a stack of instructions describing every room. You can't live in a blueprint.",
    },
    fact: "1 request · 200 OK",
  },
  {
    id: "dom",
    Art: DomArt,
    label: { code: "DOM", vibe: "Frame" },
    title: { code: "The page as a tree", vibe: "The frame goes up" },
    about: {
      code: "The parser reads the bytes top to bottom and builds one node per tag. JavaScript reads and edits this tree; change a node and the page follows.",
      vibe: "Builders read the plans and raise the frame: one beam per room, each fixed to the one above it. Move a beam and the house changes shape.",
    },
    fact: "5 nodes",
  },
  {
    id: "cssom",
    Art: CssomArt,
    label: { code: "CSSOM", vibe: "Finishes" },
    title: { code: "Every style rule, parsed", vibe: "Paint and fittings picked" },
    about: {
      code: "CSS gets its own tree. The browser matches each rule to DOM nodes to decide every element's colour, size and font.",
      vibe: "A separate list says how everything should look: wall colours, sign sizes, which room gets the big windows. Each item is matched to a beam.",
    },
    fact: "3 rules matched",
  },
  {
    id: "layout",
    Art: LayoutArt,
    label: { code: "Render tree", vibe: "Floor plan" },
    title: { code: "Boxes, measured", vibe: "Everything measured" },
    about: {
      code: "DOM and CSSOM merge into the render tree, minus anything hidden. Layout then measures each box: where it sits and how big it is.",
      vibe: "Frame plus finishes, minus anything walled off. Now every room gets its exact size and spot on the plot.",
    },
    fact: "4 boxes laid out",
  },
  {
    id: "pixels",
    Art: PixelsArt,
    label: { code: "Pixels", vibe: "The view" },
    title: { code: "The painted frame", vibe: "Doors open" },
    about: {
      code: "Paint fills each box with colour and text, and the compositor stacks it all into one frame on screen. At 60 fps the browser gets 16.6 ms per frame.",
      vibe: "Painters fill in every surface and the house is shown in one go. This is all visitors ever see; nobody sees the frame.",
    },
    fact: "1 frame · 16.6 ms",
  },
];

const spring = { type: "spring", bounce: 0, duration: 0.7 } as const;

function Slab({
  inset = 0,
  children,
  tint = false,
  active = false,
  dim = false,
  pulse = 0,
  onClick,
}: {
  inset?: number;
  children?: React.ReactNode;
  tint?: boolean;
  active?: boolean;
  dim?: boolean;
  pulse?: number; // changes each time a sandbox edit re-runs this layer; 0 = never
  onClick?: () => void;
}) {
  // Dimmed parts stay opaque (a paper veil, not opacity) so layers behind never show through.
  return (
    <>
      {/* underside, offset down to read as the slab's edge */}
      <div
        className={`absolute rounded-md transition-colors duration-300 ${dim ? "bg-tray" : "bg-slab"}`}
        style={{ inset, transform: `translateZ(${-SLAB}px)` }}
      />
      <div
        onClick={onClick}
        className={`absolute overflow-hidden rounded-md border-[1.5px] transition-colors duration-300 ${
          active ? "border-cobalt-bright outline-2 outline-cobalt-bright" : dim ? "border-ink/25" : "border-ink"
        } ${tint ? "bg-tray" : "bg-paper"} ${onClick ? "cursor-pointer" : ""}`}
        style={{ inset }}
      >
        {children}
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

// Unscaled bounding box of the fully exploded model + labels, measured from the stage centre.
const EXTENT = {
  left: 200, // tray's left corner
  top: 385, // top layer's back corner when exploded
  width: 200 + 320, // + right side out to the end of the widest label
  height: 385 + 120, // + tray's front corner and slab
};
// Collapsed, the model only spans this much above/below the stage centre.
const COLLAPSED = { top: 103, bottom: 115 };
const COLLAPSED_ZOOM = 1.2;
const PAD = 16;
const CARD_SPACE = 346; // inspect card width + its margins; the model moves right of it on wide frames
const WIDE_FRAME = 720; // frame width below which the card drops under the stage instead
const MIN_SCALE = 0.55;
const MAX_SCALE = 1.4;

function useFitScale() {
  const frameRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(EXTENT.width + 2 * PAD);

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const fit = (width - 2 * PAD) / EXTENT.width;
  const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, fit));
  return { frameRef, width, scale, fit };
}

export function BrowserStage() {
  const exploded = useBench((s) => s.exploded);
  const onScreen = useBench((s) => s.onScreen);
  const step = browserChassis.steps[useBench((s) => s.buildStep)];
  const builtLayers = step.layers;
  const requesting = step.id === "type-url";
  const activeLayerId = useBench((s) => s.activeLayerId);
  const setActiveLayer = useBench((s) => s.setActiveLayer);
  const lens = useBench((s) => s.lens);
  const pulse = useBench((s) => s.pulse);
  const gap = exploded && !onScreen ? GAP_EXPLODED : GAP_COLLAPSED;
  const { frameRef, width, scale, fit } = useFitScale();

  const activeIndex = layers.findIndex((l) => l.id === activeLayerId);
  const cardBeside = activeIndex >= 0 && width >= WIDE_FRAME;

  // Where the stage centre goes and how big the model is. Collapsed, it zooms in (as far as the
  // width allows) and sits mid-frame, so the room kept for the exploded stack doesn't sit empty above it.
  // With the inspect card open beside it, the model shrinks to fit the space right of the card.
  const frameHeight = EXTENT.height * scale + 2 * PAD;
  let S = exploded ? scale : scale * Math.max(1, Math.min(COLLAPSED_ZOOM, fit / scale));
  const regionLeft = cardBeside ? CARD_SPACE : 0;
  if (cardBeside) S = Math.min(S, (width - regionLeft - 2 * PAD) / EXTENT.width);
  let cx = regionLeft + (width - regionLeft - EXTENT.width * S) / 2 + EXTENT.left * S;
  let cy = exploded
    ? (frameHeight - EXTENT.height * S) / 2 + EXTENT.top * S
    : frameHeight / 2 - ((COLLAPSED.bottom - COLLAPSED.top) / 2) * S;

  // On screen: face the page head-on and blow the monitor up to fill the frame.
  if (onScreen) {
    S = Math.min(MONITOR.maxScale, (frameHeight - 2 * PAD) / MONITOR.height, (width - 2 * PAD) / MONITOR.width);
    cx = width / 2;
    cy = (frameHeight - MONITOR.height * S) / 2 + MONITOR.top * S;
  }

  // Rewinding the build removes layers; an inspected layer that's gone closes its card.
  useEffect(() => {
    if (activeIndex >= builtLayers) setActiveLayer(null);
  }, [activeIndex, builtLayers, setActiveLayer]);

  useEffect(() => {
    if (!activeLayerId) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setActiveLayer(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeLayerId, setActiveLayer]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative">
        <div
          ref={frameRef}
          className="relative overflow-hidden rounded-md"
          style={{ height: frameHeight }}
          // Clicking empty bench space puts the inspected layer back.
          onClick={(e) => e.target === e.currentTarget && setActiveLayer(null)}
        >
          {/* Stage centre; everything is positioned from this point. Scaled to fill the canvas width. */}
          <motion.div
            className="absolute left-0 top-0"
            initial={false}
            animate={{ x: cx, y: cy, scale: S }}
            transition={spring}
          >
            {/* Monitor housing: flat, behind the page, only there when viewed on screen. */}
            <motion.div
              aria-hidden
              className="pointer-events-none absolute"
              style={{ left: -MONITOR.width / 2, top: -MONITOR.top, width: MONITOR.width }}
              initial={false}
              animate={{ opacity: onScreen ? 1 : 0, scale: onScreen ? 1 : 0.92 }}
              transition={{ ...spring, delay: onScreen ? 0.35 : 0 }}
            >
              <div className="rounded-xl bg-slab" style={{ height: H + 2 * BEZEL }} />
              <div className="mx-auto bg-slab" style={{ width: NECK.width, height: NECK.height }} />
              <div className="mx-auto rounded-full bg-slab" style={{ width: BASE.width, height: BASE.height }} />
            </motion.div>

            {/* The isometric stage. On screen, the camera swings round to look straight at the page. */}
            <motion.div
              className="absolute"
              style={{ width: W, height: H, left: -W / 2, top: -H / 2, transformStyle: "preserve-3d" }}
              initial={false}
              animate={{ rotateX: onScreen ? 0 : ISO_TILT.x, rotateZ: onScreen ? 0 : ISO_TILT.z }}
              transition={{ ...spring, duration: 0.9 }}
            >
              {/* Bench tray the browser sits on */}
              <div
                className={`absolute transition-opacity duration-300 ${onScreen ? "opacity-0" : ""}`}
                style={{ inset: -22, transform: "translateZ(-18px)", transformStyle: "preserve-3d" }}
              >
                <Slab tint dim={activeIndex >= 0} />
              </div>

              {/* "Type URL": nothing has downloaded yet, so the bench shows the request leaving instead. */}
              <motion.div
                className="pointer-events-none absolute"
                style={{ left: 0, width: W, top: (H - URL_BAR_H) / 2, height: URL_BAR_H, transformStyle: "preserve-3d" }}
                initial={false}
                animate={{ z: requesting ? 0 : DROP, opacity: requesting ? 1 : 0 }}
                transition={spring}
              >
                <Slab>
                  <UrlBarArt />
                </Slab>
              </motion.div>
              {requesting && (
                <motion.div
                  className="pointer-events-none absolute rounded-sm border-[1.5px] border-ink bg-warning"
                  style={{ left: W / 2 - 8, top: H / 2 - 8, width: 16, height: 16 }}
                  initial={{ z: 8, opacity: 0 }}
                  // The GET request travelling up and away to the server.
                  animate={{ z: [8, 90, 170], opacity: [0, 1, 0] }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut", repeatDelay: 0.3 }}
                />
              )}
  
              {layers.map(({ id, Art }, i) => (
                <motion.div
                  key={id}
                  className={`absolute inset-0 ${i < builtLayers && !onScreen ? "" : "pointer-events-none"}`}
                  style={{ transformStyle: "preserve-3d" }}
                  initial={false}
                  // Unbuilt layers wait above the stack, invisible, and drop into place when their step runs.
                  animate={{ z: i * gap + (i < builtLayers ? 0 : DROP), opacity: i < builtLayers ? 1 : 0 }}
                  transition={{ ...spring, delay: (exploded ? i : layers.length - 1 - i) * 0.04 }}
                >
                  <Slab
                    active={id === activeLayerId}
                    dim={activeIndex >= 0 && id !== activeLayerId}
                    pulse={pulse.layers.includes(id) ? pulse.n : 0}
                    onClick={() => setActiveLayer(id)}
                  >
                    <Art />
                  </Slab>
                </motion.div>
              ))}
            </motion.div>
  
            {/* Leader-line labels: flat 2D overlay that rides up with each layer. Click one to inspect it. */}
            {layers.map(({ id, label }, i) => {
              // Exploded: every built layer is labelled. Collapsed: only the top of the stack.
              const visible = !onScreen && i < builtLayers && (exploded || i === builtLayers - 1);
              const active = id === activeLayerId;
              return (
                <motion.div
                  key={id}
                  className="pointer-events-none absolute flex items-center"
                  style={{ left: CORNER_X, top: CORNER_Y }}
                  initial={false}
                  animate={{ y: -i * gap * SIN60, opacity: visible ? 1 : 0 }}
                  transition={{ ...spring, delay: (exploded ? i : layers.length - 1 - i) * 0.04 }}
                >
                  <span className={`block h-[1.5px] w-8 -translate-y-1/2 ${active ? "bg-cobalt-bright" : "bg-ink"}`} />
                  <button
                    type="button"
                    tabIndex={visible ? 0 : -1}
                    aria-pressed={active}
                    onClick={() => setActiveLayer(active ? null : id)}
                    className={`-translate-y-1/2 whitespace-nowrap rounded-full border-[1.5px] px-2 py-0.5 font-mono text-[10px] uppercase transition-colors ${
                      visible ? "pointer-events-auto" : ""
                    } ${
                      active
                        ? "border-cobalt-bright bg-cobalt-bright text-white"
                        : "border-ink bg-paper hover:bg-ink hover:text-paper"
                    }`}
                  >
                    {label[lens]}
                  </button>
                </motion.div>
              );
            })}
          </motion.div>
        </div>

        {/* Outside the clipped frame so a tall card can sit below the stage on phones. */}
        <AnimatePresence>
          {activeIndex >= 0 && (
            <LayerCard
              lens={lens}
              key="card"
              beside={cardBeside}
              layer={layers[activeIndex]}
              index={activeIndex}
              total={layers.length}
              onClose={() => setActiveLayer(null)}
              onStep={(dir) => setActiveLayer(layers[(activeIndex + dir + layers.length) % layers.length].id)}
            />
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
