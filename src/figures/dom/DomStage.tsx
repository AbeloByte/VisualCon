"use client";

import { motion, MotionConfig } from "motion/react";
import { stageSpring } from "@/components/stage/iso";
import { flatOnFloor, project, toPoints, type Point } from "@/lib/isoProjection";
import { useBench } from "@/store/BenchProvider";
import { domTree, type DomScene } from "./content";
import { layoutTree, shoppingListWithEggs, tokenize, treeStats, type PlacedNode } from "./tree";

// Fig. 02: the DOM as a building. Each generation is a floor; deeper nodes sit on lower floors.
// Every node is positioned on its own, so it can travel between the sheet, the row and the tree.

const SLOT = 90; // floor distance between neighbouring leaves
const BLOCK = { half: 17, height: 16 }; // element block footprint half-size and height
const CHIP = { halfU: 28, halfV: 10, height: 1 }; // flat text-node tag
const FLOOR_DEPTH = 30; // floor plate half-depth along v
const FLOOR_MARGIN = 0.6 * SLOT;
const GAP = { collapsed: 44, exploded: 64 }; // screen distance between floors
const ROW = { depth: 2, spacing: 44 }; // "Make nodes": elements stand in one line on the middle floor
const DROP = 40; // how far above its spot a node waits before it appears
const LABEL_ROOM = 96;
const PAD = 16;

// Every node that ever appears (the appended tree is a superset of the original).
const allNodes = layoutTree(shoppingListWithEggs);
const levels = treeStats(allNodes).levels;
const layouts = new Map(domTree.steps.map((s) => [s.scene.tree, layoutTree(s.scene.tree)]));
const elementOrder = allNodes.filter((n) => n.kind === "element").map((n) => n.id);

const span = {
  min: Math.min(...allNodes.map((n) => n.slot * SLOT)) - FLOOR_MARGIN,
  max: Math.max(...allNodes.map((n) => n.slot * SLOT)) + FLOOR_MARGIN,
};
const centreU = (span.min + span.max) / 2;
const floorCorners = [
  project(span.min, -FLOOR_DEPTH),
  project(span.max, -FLOOR_DEPTH),
  project(span.max, FLOOR_DEPTH),
  project(span.min, FLOOR_DEPTH),
];

// The viewBox fits the exploded building plus labels; collapsed, the building is re-centred inside it.
const xs = floorCorners.map((p) => p.x);
const ys = floorCorners.map((p) => p.y);
const VIEW = {
  x: Math.min(...xs) - PAD,
  y: Math.min(...ys) - BLOCK.height - PAD - DROP,
  width: Math.max(...xs) - Math.min(...xs) + LABEL_ROOM + 2 * PAD,
  height: Math.max(...ys) - Math.min(...ys) + (levels - 1) * GAP.exploded + BLOCK.height + 2 * PAD + DROP,
};
const RECENTRE = ((levels - 1) * (GAP.exploded - GAP.collapsed)) / 2;

const topOf = (n: PlacedNode) => (n.kind === "element" ? BLOCK.height : CHIP.height);
const shift = (p: Point, dy: number): Point => ({ x: p.x, y: p.y + dy });

type Spot = { u: number; depth: number; visible: boolean };

// Where a node stands in a scene, and whether it's there at all.
function spotOf(node: PlacedNode, scene: DomScene): Spot {
  const inTree = layouts.get(scene.tree)!.find((n) => n.id === node.id);
  const target = inTree ?? node; // not in this version of the page: wait above its eventual spot
  const shown = !!inTree && (node.kind === "element" ? scene.elements !== "none" : scene.texts && scene.elements === "tree");

  if (node.kind === "element" && scene.elements === "row") {
    const i = elementOrder.filter((id) => layouts.get(scene.tree)!.some((n) => n.id === id)).indexOf(node.id);
    const count = layouts.get(scene.tree)!.filter((n) => n.kind === "element").length;
    return { u: centreU + (i - (count - 1) / 2) * ROW.spacing, depth: ROW.depth, visible: shown };
  }
  return { u: target.slot * SLOT, depth: target.depth, visible: shown };
}

export function DomStage() {
  const exploded = useBench((s) => s.exploded);
  const scene = domTree.steps[useBench((s) => s.buildStep)].scene;
  const gap = exploded ? GAP.exploded : GAP.collapsed;

  const spots = new Map(allNodes.map((n) => [n.id, spotOf(n, scene)]));
  const screenOf = (id: string, z = 0) => {
    const s = spots.get(id)!;
    return shift(project(s.u, 0, z), s.depth * gap);
  };
  // Upper floors are nearer the camera, so they draw last; within a floor, far (high u) first.
  const drawOrder = [...allNodes].sort((a, b) => {
    const sa = spots.get(a.id)!;
    const sb = spots.get(b.id)!;
    return sb.depth - sa.depth || sb.u - sa.u;
  });
  const nodeCount = layouts.get(scene.tree)!.length;

  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto w-full max-w-[600px]">
        <svg
          viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`}
          className="h-auto w-full overflow-visible"
          role="img"
          aria-label={`DOM tree: ${nodeCount} nodes on ${levels} levels`}
        >
          <motion.g initial={false} animate={{ y: exploded ? 0 : RECENTRE }} transition={stageSpring}>
            {Array.from({ length: levels }, (_, depth) => (
              <Floor key={depth} depth={depth} gap={gap} showLabel={exploded} />
            ))}

            <MarkupSheet mode={scene.sheet} at={ROW.depth * gap} />

            {allNodes
              .filter((n) => n.parentId)
              .map((child) => {
                const parent = allNodes.find((p) => p.id === child.parentId)!;
                const childSpot = spots.get(child.id)!;
                const linked = scene.elements === "tree" && childSpot.visible;
                // Along the parent's floor to the spot above the child, then straight down to its top.
                const from = screenOf(parent.id);
                const corner = shift(project(childSpot.u, 0), spots.get(parent.id)!.depth * gap);
                const to = screenOf(child.id, topOf(child));
                return (
                  <motion.path
                    key={child.id}
                    fill="none"
                    stroke="var(--cobalt)"
                    strokeWidth={1.5}
                    initial={false}
                    animate={{ d: `M${from.x},${from.y} L${corner.x},${corner.y} L${to.x},${to.y}`, opacity: linked ? 1 : 0 }}
                    transition={stageSpring}
                  />
                );
              })}

            {drawOrder.map((node) => {
              const spot = spots.get(node.id)!;
              const at = screenOf(node.id);
              return (
                <motion.g
                  key={node.id}
                  initial={false}
                  animate={{ x: at.x, y: spot.visible ? at.y : at.y - DROP, opacity: spot.visible ? 1 : 0 }}
                  transition={stageSpring}
                >
                  {node.kind === "element" ? <ElementBlock label={node.label} /> : <TextChip label={node.label} />}
                  {scene.repaired === node.id && spot.visible && <RepairBadge />}
                </motion.g>
              );
            })}
          </motion.g>
        </svg>
      </div>
    </MotionConfig>
  );
}

function Floor({ depth, gap, showLabel }: { depth: number; gap: number; showLabel: boolean }) {
  const labelAt = project(span.max, 0);
  return (
    <motion.g initial={false} animate={{ y: depth * gap }} transition={stageSpring}>
      <polygon points={toPoints(floorCorners)} fill="none" stroke="var(--ink)" strokeOpacity={0.35} strokeWidth={1} strokeDasharray="4 4" />
      <motion.g initial={false} animate={{ opacity: showLabel ? 1 : 0 }} transition={stageSpring}>
        <line x1={labelAt.x + 8} y1={labelAt.y} x2={labelAt.x + 30} y2={labelAt.y} stroke="var(--ink)" strokeWidth={1.5} />
        <text x={labelAt.x + 36} y={labelAt.y + 3.5} fontSize={10} fontFamily="var(--font-jetbrains-mono)" fill="var(--ink)" letterSpacing="0.08em">
          DEPTH {depth}
        </text>
      </motion.g>
    </motion.g>
  );
}

// --- The raw markup, lying flat on the middle floor -------------------------------------------

const SHEET = { charWidth: 6.7, tokenGap: 10, lineHeight: 21, margin: 12 }; // charWidth: 10px JetBrains Mono, measured
// The sheet shows the page as first loaded, before JavaScript adds anything.
const sheetTokens = tokenize(domTree.steps.find((s) => s.id === "load")!.scene.tree);

const sheetLayout = (() => {
  let u = 0;
  let line = 0;
  const placed = sheetTokens.map((t) => {
    const width = t.value.length * SHEET.charWidth;
    const item = { ...t, u, line, width };
    u += width + SHEET.tokenGap;
    if (t.lineBreakAfter) {
      u = 0;
      line++;
    }
    return item;
  });
  const lines = Math.max(...placed.map((t) => t.line)) + 1;
  const widest = Math.max(...placed.map((t) => t.u + t.width));
  return { placed, lines, widest };
})();

const tokenStyle = {
  start: { stroke: "var(--cobalt)", text: "var(--cobalt)", dash: undefined },
  end: { stroke: "var(--ink)", text: "var(--ink)", dash: undefined },
  text: { stroke: "var(--ink)", text: "var(--ink)", dash: "3 2" },
} as const;

function MarkupSheet({ mode, at }: { mode: DomScene["sheet"]; at: number }) {
  const { placed, lines, widest } = sheetLayout;
  const u0 = centreU - widest / 2;
  const v0 = -((lines - 1) * SHEET.lineHeight) / 2;
  const m = SHEET.margin;
  const corner = (u: number, v: number) => project(u, v, 1);
  const outline = [
    corner(u0 - m, v0 - m),
    corner(u0 + widest + m, v0 - m),
    corner(u0 + widest + m, v0 + (lines - 1) * SHEET.lineHeight + m),
    corner(u0 - m, v0 + (lines - 1) * SHEET.lineHeight + m),
  ];

  return (
    <motion.g initial={false} animate={{ y: at, opacity: mode === "none" ? 0 : 1 }} transition={stageSpring} aria-hidden>
      <polygon points={toPoints(outline)} fill="var(--paper)" stroke="var(--ink)" strokeWidth={1.25} />
      {placed.map((t, i) => {
        const v = v0 + t.line * SHEET.lineHeight;
        const style = tokenStyle[t.kind];
        const boxed = mode === "tokens";
        return (
          <g key={i}>
            <motion.polygon
              points={toPoints([corner(u0 + t.u - 2, v - 7), corner(u0 + t.u + t.width + 2, v - 7), corner(u0 + t.u + t.width + 2, v + 7), corner(u0 + t.u - 2, v + 7)])}
              fill="none"
              stroke={style.stroke}
              strokeWidth={1.25}
              strokeDasharray={style.dash}
              initial={false}
              animate={{ opacity: boxed ? 1 : 0 }}
              transition={{ duration: 0.3, delay: boxed ? i * 0.03 : 0 }}
            />
            <text
              transform={flatOnFloor(corner(u0 + t.u, v))}
              dominantBaseline="central"
              fontSize={10}
              fontFamily="var(--font-jetbrains-mono)"
              fill={boxed ? style.text : "var(--ink)"}
            >
              {t.value}
            </text>
          </g>
        );
      })}
    </motion.g>
  );
}

// --- Node artwork, drawn at the origin; the caller positions it -----------------------------

function ElementBlock({ label }: { label: string }) {
  const { half: b, height: h } = BLOCK;
  const at = (du: number, dv: number, z: number) => project(du, dv, z);
  const face = { stroke: "var(--ink)", strokeWidth: 1.25, strokeLinejoin: "round" as const };

  return (
    <g>
      {/* Two visible sides, then the lid with the tag name on it. */}
      <polygon points={toPoints([at(-b, -b, 0), at(-b, b, 0), at(-b, b, h), at(-b, -b, h)])} fill="var(--cobalt)" fillOpacity={0.32} {...face} />
      <polygon points={toPoints([at(-b, b, 0), at(b, b, 0), at(b, b, h), at(-b, b, h)])} fill="var(--cobalt)" fillOpacity={0.16} {...face} />
      <polygon points={toPoints([at(-b, -b, h), at(b, -b, h), at(b, b, h), at(-b, b, h)])} fill="var(--paper)" {...face} />
      <text
        transform={flatOnFloor(at(0, 0, h))}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={10}
        fontWeight={700}
        fontFamily="var(--font-jetbrains-mono)"
        fill="var(--cobalt)"
      >
        {label}
      </text>
    </g>
  );
}

function TextChip({ label }: { label: string }) {
  const { halfU, halfV, height } = CHIP;
  const at = (du: number, dv: number) => project(du, dv, height);
  return (
    <g>
      <polygon
        points={toPoints([at(-halfU, -halfV), at(halfU, -halfV), at(halfU, halfV), at(-halfU, halfV)])}
        fill="var(--paper)"
        stroke="var(--ink)"
        strokeWidth={1}
        strokeDasharray="3 2"
      />
      <text transform={flatOnFloor(at(0, 0))} textAnchor="middle" dominantBaseline="central" fontSize={9} fontFamily="var(--font-jetbrains-mono)" fill="var(--ink)">
        “{label}”
      </text>
    </g>
  );
}

// Upright tag over a node whose closing tag the parser added for us.
function RepairBadge() {
  const top = project(0, 0, BLOCK.height);
  const width = 112;
  return (
    <motion.g initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={stageSpring}>
      <line x1={top.x} y1={top.y - 4} x2={top.x} y2={top.y - 14} stroke="var(--signal)" strokeWidth={1.5} />
      <rect x={top.x - width / 2} y={top.y - 30} width={width} height={16} rx={8} fill="var(--paper)" stroke="var(--signal)" strokeWidth={1.5} />
      <text x={top.x} y={top.y - 22} textAnchor="middle" dominantBaseline="central" fontSize={9} fontFamily="var(--font-jetbrains-mono)" fill="var(--signal)">
        &lt;/li&gt; auto-closed
      </text>
    </motion.g>
  );
}
