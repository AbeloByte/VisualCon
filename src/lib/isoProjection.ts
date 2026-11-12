// 2D isometric projection for SVG stages.
// u runs up-right on screen, v runs down-right, z is height above the floor.

const COS30 = Math.cos(Math.PI / 6);
const SIN30 = 0.5;

export type Point = { x: number; y: number };

export function project(u: number, v: number, z = 0): Point {
  return { x: (u + v) * COS30, y: (v - u) * SIN30 - z };
}

// SVG `points` attribute for a polygon.
export const toPoints = (pts: Point[]) => pts.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(" ");

// SVG transform that lays text flat on the floor, reading along the u axis.
export function flatOnFloor(at: Point) {
  return `matrix(${COS30},${-SIN30},${COS30},${SIN30},${at.x.toFixed(2)},${at.y.toFixed(2)})`;
}
