"use client";

import { motion, MotionConfig } from "motion/react";
import { stageSpring } from "@/components/stage/iso";
import { flatOnFloor, project, toPoints, type Point } from "@/lib/isoProjection";
import { useBench } from "@/store/BenchProvider";
import { layoutTree, shoppingList, treeStats, type PlacedNode } from "./tree";

// Fig. 02: the DOM as a building. Each generation is a floor; deeper nodes sit on lower floors.

const SLOT = 90; // floor distance between neighbouring leaves
const BLOCK = { half: 17, height: 16 }; // element block footprint half-size and height
const CHIP = { halfU: 28, halfV: 10, height: 1 }; // flat text-node tag
const FLOOR_DEPTH = 30; // floor plate half-depth along v
const FLOOR_MARGIN = 0.6 * SLOT;
const GAP = { collapsed: 44, exploded: 64 }; // screen distance between floors; collapsed still clears a block
const LABEL_ROOM = 96; // space right of the floors for depth labels
const PAD = 16;

const nodes = layoutTree(shoppingList);
const levels = treeStats(nodes).levels;
const byId = new Map(nodes.map((n) => [n.id, n]));
const uOf = (n: PlacedNode) => n.slot * SLOT;
const topOf = (n: PlacedNode) => (n.kind === "element" ? BLOCK.height : CHIP.height);

const span = { min: Math.min(...nodes.map(uOf)) - FLOOR_MARGIN, max: Math.max(...nodes.map(uOf)) + FLOOR_MARGIN };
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
  y: Math.min(...ys) - BLOCK.height - PAD,
  width: Math.max(...xs) - Math.min(...xs) + LABEL_ROOM + 2 * PAD,
  height: Math.max(...ys) - Math.min(...ys) + (levels - 1) * GAP.exploded + BLOCK.height + 2 * PAD,
};
const RECENTRE = ((levels - 1) * (GAP.exploded - GAP.collapsed)) / 2;

// Far-to-near, so nearer blocks are drawn over farther ones (larger u sits farther back).
const depthOrder = (a: PlacedNode, b: PlacedNode) => uOf(b) - uOf(a);

export function DomStage() {
  const exploded = useBench((s) => s.exploded);
  const gap = exploded ? GAP.exploded : GAP.collapsed;

  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto w-full max-w-[600px]">
        <svg
          viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`}
          className="h-auto w-full overflow-visible"
          role="img"
          aria-label={`DOM tree: ${nodes.length} nodes on ${levels} levels`}
        >
          <motion.g initial={false} animate={{ y: exploded ? 0 : RECENTRE }} transition={stageSpring}>
            {/* Deepest floor first: upper floors are nearer the camera and draw over lower ones. */}
            {Array.from({ length: levels }, (_, d) => levels - 1 - d).map((depth) => (
              <Floor key={depth} depth={depth} gap={gap} showLabel={exploded} />
            ))}
          </motion.g>
        </svg>
      </div>
    </MotionConfig>
  );
}

function Floor({ depth, gap, showLabel }: { depth: number; gap: number; showLabel: boolean }) {
  const onFloor = nodes.filter((n) => n.depth === depth).sort(depthOrder);
  const childrenBelow = nodes.filter((n) => n.depth === depth + 1);
  const labelAt = project(span.max, 0);

  return (
    <motion.g initial={false} animate={{ y: depth * gap }} transition={stageSpring}>
      <polygon points={toPoints(floorCorners)} fill="none" stroke="var(--ink)" strokeOpacity={0.35} strokeWidth={1} strokeDasharray="4 4" />

      {/* Branches on this floor run from each parent to the spot right above each child. */}
      {childrenBelow.map((child) => {
        const parent = byId.get(child.parentId!)!;
        const a = project(uOf(parent), 0);
        const b = project(uOf(child), 0);
        return <line key={child.id} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="var(--cobalt)" strokeWidth={1.5} />;
      })}

      {/* Drop lines from the floor above down to each node; they stretch as floors spread apart. */}
      {onFloor
        .filter((n) => n.parentId)
        .map((n) => (
          <DropLine key={n.id} from={project(uOf(n), 0, topOf(n))} length={gap - topOf(n)} />
        ))}

      {onFloor.map((n) => (n.kind === "element" ? <ElementBlock key={n.id} node={n} /> : <TextChip key={n.id} node={n} />))}

      <motion.g initial={false} animate={{ opacity: showLabel ? 1 : 0 }} transition={stageSpring}>
        <line x1={labelAt.x + 8} y1={labelAt.y} x2={labelAt.x + 30} y2={labelAt.y} stroke="var(--ink)" strokeWidth={1.5} />
        <text x={labelAt.x + 36} y={labelAt.y + 3.5} fontSize={10} fontFamily="var(--font-jetbrains-mono)" fill="var(--ink)" letterSpacing="0.08em">
          DEPTH {depth}
        </text>
      </motion.g>
    </motion.g>
  );
}

// A vertical line of 1 unit, scaled up to the current gap so it stays a pure transform animation.
function DropLine({ from, length }: { from: Point; length: number }) {
  return (
    <motion.rect
      x={from.x - 0.75}
      y={from.y - 1}
      width={1.5}
      height={1}
      fill="var(--cobalt)"
      // Grow upward from the node: Motion owns transform-origin, so set it through originY, not CSS.
      style={{ transformBox: "fill-box", originY: 1 }}
      initial={false}
      animate={{ scaleY: length }}
      transition={stageSpring}
    />
  );
}

function ElementBlock({ node }: { node: PlacedNode }) {
  const u = uOf(node);
  const { half: b, height: h } = BLOCK;
  const at = (du: number, dv: number, z: number) => project(u + du, dv, z);

  return (
    <g>
      {/* Two visible sides (facing down-left and down-right), then the lid with the tag name on it. */}
      <polygon points={toPoints([at(-b, -b, 0), at(-b, b, 0), at(-b, b, h), at(-b, -b, h)])} fill="var(--cobalt)" fillOpacity={0.32} stroke="var(--ink)" strokeWidth={1.25} strokeLinejoin="round" />
      <polygon points={toPoints([at(-b, b, 0), at(b, b, 0), at(b, b, h), at(-b, b, h)])} fill="var(--cobalt)" fillOpacity={0.16} stroke="var(--ink)" strokeWidth={1.25} strokeLinejoin="round" />
      <polygon points={toPoints([at(-b, -b, h), at(b, -b, h), at(b, b, h), at(-b, b, h)])} fill="var(--paper)" stroke="var(--ink)" strokeWidth={1.25} strokeLinejoin="round" />
      <text
        transform={flatOnFloor(at(0, 0, h))}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={10}
        fontWeight={700}
        fontFamily="var(--font-jetbrains-mono)"
        fill="var(--cobalt)"
      >
        {node.label}
      </text>
    </g>
  );
}

function TextChip({ node }: { node: PlacedNode }) {
  const u = uOf(node);
  const { halfU, halfV, height } = CHIP;
  const at = (du: number, dv: number) => project(u + du, dv, height);

  return (
    <g>
      <polygon
        points={toPoints([at(-halfU, -halfV), at(halfU, -halfV), at(halfU, halfV), at(-halfU, halfV)])}
        fill="var(--paper)"
        stroke="var(--ink)"
        strokeWidth={1}
        strokeDasharray="3 2"
      />
      <text
        transform={flatOnFloor(at(0, 0))}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={9}
        fontFamily="var(--font-jetbrains-mono)"
        fill="var(--ink)"
      >
        “{node.label}”
      </text>
    </g>
  );
}
