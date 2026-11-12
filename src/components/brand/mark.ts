// The VisualCon mark: three isometric slabs in an exploded stack, the way every figure takes a system apart.
// Geometry lives here so the logo and the app icons draw exactly the same shape (32×32 units).

export const MARK_VIEWBOX = "0 0 32 32";

const slab = (cy: number) => {
  const [half, rise] = [11, 5.5]; // 2:1 isometric diamond
  return `${16 - half},${cy} 16,${cy - rise} ${16 + half},${cy} 16,${cy + rise}`;
};

// Bottom to top. The top slab is drawn last so it sits in front.
export const MARK_SLABS = { bottom: slab(22.5), middle: slab(16), top: slab(9.5) };
