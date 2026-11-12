// Shared isometric geometry for every figure's stage.

// Layer face size in px, before the isometric tilt.
export const FACE = { width: 260, height: 190 };
export const SLAB_DEPTH = 5; // visible thickness of each slab

// Isometric camera: tilt the floor back 60°, turn it 45°.
export const ISO_TILT = { x: 60, z: -45 };
export const SIN60 = Math.sin(Math.PI / 3);
const COS60 = 0.5;

// Screen position of a face's right-hand corner, relative to the stage centre, after the tilt.
export function rightCorner(width: number, height: number) {
  return {
    x: (Math.SQRT1_2 * (width + height)) / 2,
    y: ((Math.SQRT1_2 * (height - width)) / 2) * COS60,
  };
}

// How far up the screen a point at height z above the floor appears.
export const liftOnScreen = (z: number) => z * SIN60;

export const stageSpring = { type: "spring", bounce: 0, duration: 0.7 } as const;
