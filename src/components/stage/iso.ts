// Shared isometric geometry for every figure's stage.

// Layer face size in px, before the isometric tilt.
export const FACE = { width: 260, height: 190 };
export const SLAB_DEPTH = 5; // visible thickness of each slab

// Isometric camera: tilt the floor back 60°, turn it 45°.
export const ISO_TILT = { x: 60, z: -45 };
export const SIN60 = Math.sin(Math.PI / 3);
const COS60 = 0.5;

// Screen position of a face's right-hand corner, relative to the stage centre, with the floor turned
// `turn` degrees from the usual isometric angle (the turntable). Stays the rightmost corner for |turn| < 45.
export function rightCorner(width: number, height: number, turn = 0) {
  const angle = ((ISO_TILT.z + turn) * Math.PI) / 180;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  // rotateZ(angle) moves the corner (w/2, h/2) within the floor; rotateX(60°) then squashes its depth.
  return {
    x: (width / 2) * cos - (height / 2) * sin,
    y: ((width / 2) * sin + (height / 2) * cos) * COS60,
  };
}

// Where a floor point at height z lands on screen, from the stage centre, with the floor turned `turn`
// degrees from the usual isometric angle. Same maths as the CSS: rotateZ, then rotateX(60°).
export function project(x: number, y: number, z: number, turn = 0) {
  const angle = ((ISO_TILT.z + turn) * Math.PI) / 180;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  return { x: x * cos - y * sin, y: (x * sin + y * cos) * COS60 - z * SIN60 };
}

// How far up the screen a point at height z above the floor appears.
export const liftOnScreen = (z: number) => z * SIN60;

export const stageSpring = { type: "spring", bounce: 0, duration: 0.7 } as const;
