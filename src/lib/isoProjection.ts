// 2D isometric projection for SVG stages.
// u runs up-right on screen, v runs down-right, z is height above the floor.
// `turn` (degrees) swings the floor round its centre first, for the turntable; heights stay upright.

const COS30 = Math.cos(Math.PI / 6);
const SIN30 = 0.5;

export type Point = { x: number; y: number };

// Turning the floor by the same sense as the CSS 3D stages' rotateZ, so all figures swing the same way.
function onFloor(u: number, v: number, turn: number) {
  if (!turn) return { u, v };
  const a = (turn * Math.PI) / 180;
  const [cos, sin] = [Math.cos(a), Math.sin(a)];
  return { u: u * cos - v * sin, v: u * sin + v * cos };
}

export function project(u: number, v: number, z = 0, turn = 0): Point {
  const p = onFloor(u, v, turn);
  return { x: (p.u + p.v) * COS30, y: (p.v - p.u) * SIN30 - z };
}

// SVG `points` attribute for a polygon.
export const toPoints = (pts: Point[]) => pts.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(" ");

// SVG transform that lays text flat on the floor, reading along the u axis.
export function flatOnFloor(at: Point, turn = 0) {
  const o = project(0, 0, 0, turn);
  const u = project(1, 0, 0, turn);
  const v = project(0, 1, 0, turn);
  const m = [u.x - o.x, u.y - o.y, v.x - o.x, v.y - o.y].map((n) => n.toFixed(4));
  return `matrix(${m.join(",")},${at.x.toFixed(2)},${at.y.toFixed(2)})`;
}
