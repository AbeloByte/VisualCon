"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, m, MotionConfig, useMotionValueEvent } from "motion/react";
import type { Lens } from "@/content/types";
import { BenchSwitch } from "@/components/stage/BenchSwitch";
import { stageSpring } from "@/components/stage/iso";
import { useTurntable } from "@/components/stage/useTurntable";
import { flatOnFloor, project, toPoints, type Point } from "@/lib/isoProjection";
import { useBench } from "@/store/BenchProvider";
import { useLens } from "@/store/settings";
import { domTree } from "./content";
import { describeNode } from "./describe";
import { DeepPanel, TokenTape, useParseWalk } from "./DomDeep";
import { useShoppingList } from "./listStore";
import { NodeCard } from "./NodeCard";
import { parseLine, parseTrace } from "./parseTrace";
import { sceneTree, type DomScene } from "./scene";
import { buildPage, layoutTree, MAX_ITEMS, QUERY, tokenize, treeStats, type PlacedNode, type Token } from "./tree";

// Fig. 02: the DOM as a building. Each generation is a floor; deeper nodes sit on lower floors.
// Every node is positioned on its own, so it can travel between the sheet, the row and the tree.

const SLOT = 72; // floor distance between neighbouring leaves
const MAX_LEAVES = MAX_ITEMS + 2; // the heading's text, every item, and the one appendChild adds
const LEVELS = 5; // html › body › h1/ul › li › text
const BLOCK = { half: 17, height: 16 }; // element block footprint half-size and height
const CHIP = { halfU: 28, halfV: 10, height: 1 }; // flat text-node tag
const FLOOR_DEPTH = 30; // floor plate half-depth along v
const GAP = { collapsed: 44, exploded: 64 }; // screen distance between floors
const ROW = { depth: 2, spacing: 44 }; // "Make nodes": elements stand in one line on the middle floor
const DROP = 40; // how far above its spot a node waits before it appears
const LABEL_ROOM = 96;
const PAD = 16;

// The building is sized for the longest list the sandbox allows, so editing never rescales it.
const HALF_SPAN = ((MAX_LEAVES - 1) / 2) * SLOT + 0.6 * SLOT;
const floorCorners = (turn = 0) => [
  project(-HALF_SPAN, -FLOOR_DEPTH, 0, turn),
  project(HALF_SPAN, -FLOOR_DEPTH, 0, turn),
  project(HALF_SPAN, FLOOR_DEPTH, 0, turn),
  project(-HALF_SPAN, FLOOR_DEPTH, 0, turn),
];
// The view is fixed at the unturned building, so turning never rescales it.
const xs = floorCorners().map((p) => p.x);
const ys = floorCorners().map((p) => p.y);
const VIEW = {
  x: Math.min(...xs) - PAD,
  y: Math.min(...ys) - BLOCK.height - PAD - DROP,
  width: Math.max(...xs) - Math.min(...xs) + LABEL_ROOM + 2 * PAD,
  height: Math.max(...ys) - Math.min(...ys) + (LEVELS - 1) * GAP.exploded + BLOCK.height + 2 * PAD + DROP,
};
const RECENTRE = ((LEVELS - 1) * (GAP.exploded - GAP.collapsed)) / 2;

const topOf = (n: PlacedNode) => (n.kind === "element" ? BLOCK.height : CHIP.height);
const shift = (p: Point, dy: number): Point => ({ x: p.x, y: p.y + dy });

type Spot = { u: number; depth: number; visible: boolean };

// Where every node stands in a scene. Trees are centred on the floor, whatever their width.
function placeNodes(scene: DomScene, current: PlacedNode[], appended: PlacedNode[]): Map<string, Spot> {
  const centred = (nodes: PlacedNode[]) => {
    const leaves = treeStats(nodes).leaves;
    return new Map(nodes.map((n) => [n.id, { u: (n.slot - (leaves - 1) / 2) * SLOT, depth: n.depth }]));
  };
  const inTree = centred(current);
  const eventual = centred(appended); // nodes not on the page yet wait above where they'll land
  const rowIds = current.filter((n) => n.kind === "element").map((n) => n.id);

  return new Map(
    appended.map((n) => {
      const spot = inTree.get(n.id) ?? eventual.get(n.id)!;
      const visible = inTree.has(n.id) && (n.kind === "element" ? scene.elements !== "none" : scene.texts && scene.elements === "tree");
      if (n.kind === "element" && scene.elements === "row" && inTree.has(n.id)) {
        const i = rowIds.indexOf(n.id);
        return [n.id, { u: (i - (rowIds.length - 1) / 2) * ROW.spacing, depth: ROW.depth, visible }];
      }
      return [n.id, { ...spot, visible }];
    }),
  );
}

export function DomStage() {
  const lens = useLens();
  const exploded = useBench((s) => s.exploded);
  const step = domTree.steps[useBench((s) => s.buildStep)];
  const deep = useBench((s) => s.deep) && !!domTree.deepView?.steps.includes(step.id);
  // Deep view rebuilds the tree from the markup as written: no query, and nothing JavaScript added.
  const scene = useMemo<DomScene>(
    () => (deep ? { ...step.scene, sheet: "none", elements: "tree", texts: true, query: false, appended: false } : step.scene),
    [deep, step],
  );
  const selectedId = useBench((s) => s.activeLayerId);
  const select = useBench((s) => s.setActiveLayer);
  const toggleExploded = useBench((s) => s.toggleExploded);
  const list = useShoppingList((s) => s.list);
  const gap = exploded ? GAP.exploded : GAP.collapsed;
  // Turntable. This stage is drawn by projecting points in JS, so unlike the CSS 3D stages it re-renders
  // as the angle changes. While turned, moves are instant so the drawing tracks the drag exactly.
  const { turn: turnValue, handlers: turntable } = useTurntable({ limit: 20 }); // a long building: past ~20° it reads as a column
  const [turn, setTurn] = useState(0);
  useMotionValueEvent(turnValue, "change", setTurn);
  const move = turn ? { duration: 0 } : stageSpring;

  const { loaded, tree, unclosed, matched } = useMemo(() => sceneTree(scene, list), [scene, list]);
  const current = useMemo(() => layoutTree(tree), [tree]);
  const everyNode = useMemo(() => layoutTree(buildPage(list, { append: true })), [list]);
  const tokens = useMemo(() => tokenize(loaded, unclosed), [loaded, unclosed]);

  // Deep view: the parser's walk through the tokens. A node exists once its token has been read, and the
  // elements still on the stack are the ones still open.
  const trace = useMemo(() => parseTrace(loaded, unclosed), [loaded, unclosed]);
  const walk = useParseWalk(trace.length, deep, `${deep}|${step.id}|${tokens.map((t) => t.value).join("")}`);
  const made = deep ? new Set(trace.slice(0, walk.at).map((s) => s.nodeId)) : null;
  const open = deep && walk.at > 0 ? trace[walk.at - 1].stack : [];
  const labelOf = (id: string) => current.find((n) => n.id === id)?.label ?? id;

  const everySpot = placeNodes(scene, current, everyNode);
  const spots = made ? new Map([...everySpot].map(([id, spot]) => [id, { ...spot, visible: spot.visible && made.has(id) }])) : everySpot;

  const screenOf = (id: string, z = 0) => {
    const s = spots.get(id)!;
    return shift(project(s.u, 0, z, turn), s.depth * gap);
  };
  // Upper floors are nearer the camera, so they draw last; within a floor, far (high u) first.
  const drawOrder = [...everyNode].sort((a, b) => {
    const sa = spots.get(a.id)!;
    const sb = spots.get(b.id)!;
    return sb.depth - sa.depth || sb.u - sa.u;
  });

  const selected = selectedId && spots.get(selectedId)?.visible ? describeNode(tree, selectedId) : null;
  useEffect(() => {
    if (selectedId && !selected) select(null); // the node left the page or isn't built yet
  }, [selectedId, selected, select]);
  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && select(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, select]);

  return (
    <MotionConfig reducedMotion="user">
      {/* A turned building can swing wider than the bench; clip it sideways rather than scroll the page. */}
      <div className="flex flex-col gap-4 overflow-x-clip xl:flex-row xl:items-start">
        <AnimatePresence>
          {selected && (
            <NodeCard
              key="card"
              info={selected}
              repaired={unclosed.includes(selected.id)}
              matched={matched.includes(selected.id)}
              lens={lens}
              onClose={() => select(null)}
            />
          )}
        </AnimatePresence>

        <div className="mx-auto flex w-full max-w-[600px] flex-col gap-3">
        {deep && <TokenTape tokens={tokens} walk={walk} />}
        <div className="relative w-full touch-pan-y" {...turntable}>
          {/* Empty bench space puts an inspected node back, otherwise spreads or stacks the floors. */}
          <BenchSwitch
            model="DOM tree"
            exploded={exploded}
            inspecting={!!selected}
            turnable
            onToggle={toggleExploded}
            onPutBack={() => select(null)}
          />
          <svg
            viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`}
            className="pointer-events-none relative h-auto w-full overflow-visible" // only the nodes take clicks
            role="group"
            aria-label={deep ? `DOM tree being built: ${current.filter((n) => made?.has(n.id)).length} of ${current.length} nodes` : `DOM tree: ${current.length} nodes on ${LEVELS} levels`}
          >
            <m.g initial={false} animate={{ y: exploded ? 0 : RECENTRE }} transition={stageSpring}>
              {Array.from({ length: LEVELS }, (_, depth) => (
                <Floor key={depth} depth={depth} gap={gap} showLabel={exploded} lens={lens} turn={turn} />
              ))}

              <MarkupSheet tokens={tokens} mode={scene.sheet} at={ROW.depth * gap} turn={turn} />
              <QueryBanner shown={scene.query} count={matched.length} lens={lens} />

              {everyNode
                .filter((n) => n.parentId)
                .map((child) => {
                  const childSpot = spots.get(child.id)!;
                  const parentSpot = spots.get(child.parentId!)!;
                  const linked = scene.elements === "tree" && childSpot.visible;
                  // Along the parent's floor to the spot above the child, then straight down to its top.
                  const from = screenOf(child.parentId!);
                  const corner = shift(project(childSpot.u, 0, 0, turn), parentSpot.depth * gap);
                  const to = screenOf(child.id, topOf(child));
                  return (
                    <m.path
                      key={child.id}
                      fill="none"
                      stroke="var(--cobalt)"
                      strokeWidth={1.5}
                      initial={false}
                      animate={{ d: `M${from.x},${from.y} L${corner.x},${corner.y} L${to.x},${to.y}`, opacity: linked ? 1 : 0 }}
                      transition={move}
                    />
                  );
                })}

              {drawOrder.map((node) => {
                const spot = spots.get(node.id)!;
                const at = screenOf(node.id);
                const isSelected = node.id === selected?.id;
                const isMatch = matched.includes(node.id);
                const dimmed = scene.query && !isMatch && node.kind === "element";
                const name = node.kind === "element" ? `<${node.label}>` : `“${node.label}”`;
                return (
                  <m.g
                    key={node.id}
                    role="button"
                    tabIndex={spot.visible ? 0 : -1}
                    aria-label={`Inspect ${name}`}
                    aria-pressed={isSelected}
                    className="cursor-pointer outline-none"
                    style={{ pointerEvents: spot.visible ? "auto" : "none" }}
                    onClick={() => select(isSelected ? null : node.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        select(isSelected ? null : node.id);
                      }
                    }}
                    initial={false}
                    animate={{ x: at.x, y: spot.visible ? at.y : at.y - DROP, opacity: !spot.visible ? 0 : dimmed ? 0.4 : 1 }}
                    transition={move}
                  >
                    {node.kind === "element" ? (
                      <ElementBlock
                        label={node.label}
                        selector={scene.attributes ? selectorOf(node.attrs) : ""}
                        selected={isSelected}
                        matched={isMatch}
                        open={open.includes(node.id)}
                        turn={turn}
                      />
                    ) : (
                      <TextChip label={node.label} selected={isSelected} turn={turn} />
                    )}
                    {unclosed.includes(node.id) && scene.elements === "tree" && spot.visible && !open.includes(node.id) && <RepairBadge lens={lens} />}
                  </m.g>
                );
              })}
            </m.g>
          </svg>
        </div>
        {deep && (
          <DeepPanel walk={walk} stack={open.map(labelOf)} line={parseLine(walk.at > 0 ? trace[walk.at - 1] : null, labelOf, lens)} lens={lens} />
        )}
        </div>
      </div>
    </MotionConfig>
  );
}

type FloorProps = { depth: number; gap: number; showLabel: boolean; lens: Lens; turn: number };

function Floor({ depth, gap, showLabel, lens, turn }: FloorProps) {
  const labelAt = project(HALF_SPAN, 0, 0, turn);
  return (
    <m.g initial={false} animate={{ y: depth * gap }} transition={stageSpring}>
      <polygon points={toPoints(floorCorners(turn))} fill="none" stroke="var(--ink)" strokeOpacity={0.35} strokeWidth={1} strokeDasharray="4 4" />
      <m.g initial={false} animate={{ opacity: showLabel ? 1 : 0 }} transition={stageSpring}>
        <line x1={labelAt.x + 8} y1={labelAt.y} x2={labelAt.x + 30} y2={labelAt.y} stroke="var(--ink)" strokeWidth={1.5} />
        <text x={labelAt.x + 36} y={labelAt.y + 3.5} fontSize={10} fontFamily="var(--font-jetbrains-mono)" fill="var(--ink)" letterSpacing="0.08em">
          {lens === "vibe" ? `GEN ${depth + 1}` : `DEPTH ${depth}`}
        </text>
      </m.g>
    </m.g>
  );
}

// --- The raw markup, lying flat on the middle floor -------------------------------------------

const SHEET = { charWidth: 6.7, tokenGap: 10, lineHeight: 21, margin: 12 }; // charWidth: 10px JetBrains Mono, measured

const tokenStyle = {
  start: { stroke: "var(--cobalt)", text: "var(--cobalt)", dash: undefined },
  end: { stroke: "var(--ink)", text: "var(--ink)", dash: undefined },
  text: { stroke: "var(--ink)", text: "var(--ink)", dash: "3 2" },
} as const;

function layoutSheet(tokens: Token[]) {
  let u = 0;
  let line = 0;
  const placed = tokens.map((t) => {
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
}

function MarkupSheet({ tokens, mode, at, turn }: { tokens: Token[]; mode: DomScene["sheet"]; at: number; turn: number }) {
  const { placed, lines, widest } = layoutSheet(tokens);
  const u0 = -widest / 2;
  const v0 = -((lines - 1) * SHEET.lineHeight) / 2;
  const pad = SHEET.margin;
  const corner = (u: number, v: number) => project(u, v, 1, turn);
  const vEnd = v0 + (lines - 1) * SHEET.lineHeight;
  const outline = [corner(u0 - pad, v0 - pad), corner(u0 + widest + pad, v0 - pad), corner(u0 + widest + pad, vEnd + pad), corner(u0 - pad, vEnd + pad)];
  const boxed = mode === "tokens";

  return (
    <m.g
      initial={false}
      animate={{ y: at, opacity: mode === "none" ? 0 : 1 }}
      transition={stageSpring}
      style={{ pointerEvents: "none" }}
      aria-hidden
    >
      <polygon points={toPoints(outline)} fill="var(--paper)" stroke="var(--ink)" strokeWidth={1.25} />
      {placed.map((t, i) => {
        const v = v0 + t.line * SHEET.lineHeight;
        const style = tokenStyle[t.kind];
        return (
          <g key={i}>
            <m.polygon
              points={toPoints([corner(u0 + t.u - 2, v - 7), corner(u0 + t.u + t.width + 2, v - 7), corner(u0 + t.u + t.width + 2, v + 7), corner(u0 + t.u - 2, v + 7)])}
              fill="none"
              stroke={style.stroke}
              strokeWidth={1.25}
              strokeDasharray={style.dash}
              initial={false}
              animate={{ opacity: boxed ? 1 : 0 }}
              transition={{ duration: 0.3, delay: boxed ? i * 0.03 : 0 }}
            />
            <text transform={flatOnFloor(corner(u0 + t.u, v), turn)} dominantBaseline="central" fontSize={10} fontFamily="var(--font-jetbrains-mono)" fill={boxed ? style.text : "var(--ink)"}>
              {t.value}
            </text>
          </g>
        );
      })}
    </m.g>
  );
}

// --- Node artwork, drawn at the origin; the caller positions it -----------------------------

// Attributes as the selector that would find them: { id: "list" } → "#list", { class: "a b" } → ".a.b".
function selectorOf(attrs: PlacedNode["attrs"]) {
  const classes = (attrs.class ?? "").split(/\s+/).filter(Boolean).map((c) => `.${c}`).join("");
  return `${attrs.id ? `#${attrs.id}` : ""}${classes}`;
}

// `open`: deep view only. The element is still on the parser's stack, so more can go inside it.
type ElementBlockProps = { label: string; selector: string; selected: boolean; matched: boolean; open?: boolean; turn: number };

function ElementBlock({ label, selector, selected, matched, open = false, turn }: ElementBlockProps) {
  const { half: b, height: h } = BLOCK;
  const at = (du: number, dv: number, z: number) => project(du, dv, z, turn);
  const face = { stroke: "var(--ink)", strokeWidth: 1.25, strokeLinejoin: "round" as const };
  const lid = selected || open
    ? { ...face, stroke: "var(--cobalt-bright)", strokeWidth: 2.5 }
    : matched
      ? { ...face, stroke: "var(--terminal)", strokeWidth: 2.5 }
      : face;

  return (
    <g>
      {/* Two visible sides, then the lid with the tag name on it. */}
      <polygon points={toPoints([at(-b, -b, 0), at(-b, b, 0), at(-b, b, h), at(-b, -b, h)])} fill="var(--cobalt)" fillOpacity={0.32} {...face} />
      <polygon points={toPoints([at(-b, b, 0), at(b, b, 0), at(b, b, h), at(-b, b, h)])} fill="var(--cobalt)" fillOpacity={0.16} {...face} />
      <polygon points={toPoints([at(-b, -b, h), at(b, -b, h), at(b, b, h), at(-b, b, h)])} fill={selected ? "var(--tray)" : "var(--paper)"} {...lid} />
      <m.text
        transform={flatOnFloor(at(0, selector ? -5 : 0, h), turn)}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={10}
        fontWeight={700}
        fontFamily="var(--font-jetbrains-mono)"
        fill="var(--cobalt)"
      >
        {label}
      </m.text>
      {/* Its id and class, written on the lid the way a selector would ask for them. */}
      <AnimatePresence>
        {selector && (
          <m.text
            transform={flatOnFloor(at(0, 8, h), turn)}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={selector.length > 7 ? 6 : 7.5}
            fontFamily="var(--font-jetbrains-mono)"
            fill="var(--ink)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={stageSpring}
          >
            {selector}
          </m.text>
        )}
      </AnimatePresence>
    </g>
  );
}

function TextChip({ label, selected, turn }: { label: string; selected: boolean; turn: number }) {
  const { halfU, halfV, height } = CHIP;
  const at = (du: number, dv: number) => project(du, dv, height, turn);
  return (
    <g>
      <polygon
        points={toPoints([at(-halfU, -halfV), at(halfU, -halfV), at(halfU, halfV), at(-halfU, halfV)])}
        fill={selected ? "var(--tray)" : "var(--paper)"}
        stroke={selected ? "var(--cobalt-bright)" : "var(--ink)"}
        strokeWidth={selected ? 2 : 1}
        strokeDasharray={selected ? undefined : "3 2"}
      />
      <text transform={flatOnFloor(at(0, 0), turn)} textAnchor="middle" dominantBaseline="central" fontSize={9} fontFamily="var(--font-jetbrains-mono)" fill="var(--ink)">
        “{label}”
      </text>
    </g>
  );
}

// Upright tag over a node whose closing tag the parser added for us.
function RepairBadge({ lens }: { lens: Lens }) {
  const top = project(0, 0, BLOCK.height);
  const width = 112;
  return (
    <m.g initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={stageSpring} style={{ pointerEvents: "none" }}>
      <line x1={top.x} y1={top.y - 4} x2={top.x} y2={top.y - 14} stroke="var(--signal)" strokeWidth={1.5} />
      <rect x={top.x - width / 2} y={top.y - 30} width={width} height={16} rx={8} fill="var(--paper)" stroke="var(--signal)" strokeWidth={1.5} />
      <text x={top.x} y={top.y - 22} textAnchor="middle" dominantBaseline="central" fontSize={9} fontFamily="var(--font-jetbrains-mono)" fill="var(--signal)">
        {lens === "vibe" ? "closed by the host" : "</li> auto-closed"}
      </text>
    </m.g>
  );
}

// The query JavaScript ran, and what it found, pinned to the top of the stage.
function QueryBanner({ shown, count, lens }: { shown: boolean; count: number; lens: Lens }) {
  const found = lens === "vibe" ? `${count} stepped forward` : `${count} match${count === 1 ? "" : "es"}`;
  return (
    <m.text
      x={VIEW.x + PAD}
      y={VIEW.y + PAD + 6}
      fontSize={11}
      fontFamily="var(--font-jetbrains-mono)"
      fill="var(--ink)"
      initial={false}
      animate={{ opacity: shown ? 1 : 0 }}
      transition={stageSpring}
      style={{ pointerEvents: "none" }}
      aria-hidden={!shown}
    >
      <tspan fill="var(--cobalt)">document.querySelectorAll(&quot;{QUERY}&quot;)</tspan>
      <tspan fill="var(--terminal)" fontWeight={700}> → {found}</tspan>
    </m.text>
  );
}
