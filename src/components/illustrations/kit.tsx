// VisualCon's illustration kit: the pieces every drawing on the site is built from, so they all match.
//
// The rules:
// - Isometric only: a block's top face is twice as wide as it is tall (the 2:1 angle the machines use).
// - Ink outlines, 1.5px, round joins. Colours are theme tokens only, so every drawing works in light and dark.
// - One idea per picture, readable at small size.
// - Motion is gentle and looping, transforms only, and stops for reduced motion (the .vc-* classes in
//   globals.css). Never put a .vc-* class on an element that also has a transform attribute: the animation
//   would replace it. Place with an outer <g transform>, animate an inner <g>.

export type Faces = { top: string; left: string; right: string };

// The face colours most drawings use.
export const FACES = {
  paper: { top: "var(--paper)", left: "var(--tray)", right: "var(--tray)" },
  cobalt: { top: "var(--cobalt-bright)", left: "var(--cobalt)", right: "var(--cobalt)" },
  dark: { top: "var(--slab)", left: "var(--slab)", right: "var(--slab)" },
} satisfies Record<string, Faces>;

// A block whose top is one colour and whose sides are the neutral tray: for slabs and layers.
export const topOnly = (top: string): Faces => ({ top, left: "var(--tray)", right: "var(--tray)" });

export const LINE = { stroke: "var(--ink)", strokeWidth: 1.5, strokeLinejoin: "round" as const };

// The three faces of a block whose top face is centred on (cx, cy): `s` is half its width (so its top face
// is 2s wide and s tall), `h` its height.
export function cubePoints(cx: number, cy: number, s: number, h: number) {
  return {
    top: `${cx},${cy - s / 2} ${cx + s},${cy} ${cx},${cy + s / 2} ${cx - s},${cy}`,
    left: `${cx - s},${cy} ${cx},${cy + s / 2} ${cx},${cy + s / 2 + h} ${cx - s},${cy + h}`,
    right: `${cx},${cy + s / 2} ${cx + s},${cy} ${cx + s},${cy + h} ${cx},${cy + s / 2 + h}`,
  };
}

// An isometric block. The far (right) side gets a dark veil, dark in both themes, so it reads as shade.
export function Cube({ cx, cy, s, h, faces, shade = true }: { cx: number; cy: number; s: number; h: number; faces: Faces; shade?: boolean }) {
  const p = cubePoints(cx, cy, s, h);
  return (
    <g>
      <polygon points={p.left} fill={faces.left} {...LINE} />
      <polygon points={p.right} fill={faces.right} {...LINE} />
      {shade && <polygon points={p.right} fill="var(--slab)" opacity={0.3} />}
      <polygon points={p.top} fill={faces.top} {...LINE} />
    </g>
  );
}

// A thin block: a layer, a lid, a tray.
export function Slab({ cx, cy, s, h = 6, top = "var(--paper)" }: { cx: number; cy: number; s: number; h?: number; top?: string }) {
  return <Cube cx={cx} cy={cy} s={s} h={h} faces={topOnly(top)} />;
}

// The soft shadow under something resting on (or hovering over) the ground.
export function Shadow({ cx, cy, rx, ry = rx / 5, opacity = 0.15, hop = false }: { cx: number; cy: number; rx: number; ry?: number; opacity?: number; hop?: boolean }) {
  return <ellipse className={hop ? "vc-shadow" : undefined} cx={cx} cy={cy} rx={rx} ry={ry} fill="var(--ink)" opacity={opacity} />;
}

// Text painted onto a block's left or right face, centred on (x, y). The text is drawn flat, then skewed
// onto the face: skewY(±26.565°) shifts every point by half its x, so it's drawn that much off to land true.
export function FaceText({
  x,
  y,
  face,
  className,
  children,
}: {
  x: number;
  y: number;
  face: "left" | "right";
  className: string;
  children: React.ReactNode;
}) {
  const left = face === "left";
  return (
    <text x={x} y={left ? y - x / 2 : y + x / 2} transform={`skewY(${left ? 26.565 : -26.565})`} textAnchor="middle" dominantBaseline="central" className={className}>
      {children}
    </text>
  );
}

// A speech bubble beside a drawing, pointing back at it. Plain HTML, so it stays crisp and selectable.
export function Bubble({ children }: { children: React.ReactNode }) {
  return (
    <span className="relative whitespace-nowrap rounded-md border-[1.5px] border-ink bg-paper px-2 py-1 font-mono text-[11px]">
      {children}
      <span aria-hidden className="absolute -left-[6px] top-1/2 size-2.5 -translate-y-1/2 rotate-45 border-b-[1.5px] border-l-[1.5px] border-ink bg-paper" />
    </span>
  );
}
