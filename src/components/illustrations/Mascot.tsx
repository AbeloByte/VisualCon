import { Bubble, Cube, FACES, Shadow } from "./kit";

// The mascot: a cobalt cube with googly eyes and a smile, hopping on the spot. VisualCon's own character.

// A pair of googly eyes on a block's left face, the first centred at (x, y). They blink now and then.
export function Eyes({ x, y }: { x: number; y: number }) {
  return (
    <g className="vc-blink">
      {[0, 12].map((dx) => (
        <g key={dx} transform={`translate(${x + dx} ${y + dx / 2})`}>
          <ellipse rx={4.5} ry={5.5} fill="var(--paper)" stroke="var(--ink)" strokeWidth={1.2} />
          <circle cx={1.2} cy={0.8} r={2} fill="var(--ink)" />
        </g>
      ))}
    </g>
  );
}

export function Mascot({ say, size = 112 }: { say?: string; size?: number }) {
  return (
    <span className="inline-flex items-center gap-3">
      <svg viewBox="0 0 120 124" width={size} height={(size * 124) / 120} aria-hidden>
        <Shadow cx={60} cy={112} rx={30} ry={6} opacity={0.25} hop />
        <g className="vc-hop">
          <Cube cx={60} cy={40} s={32} h={34} faces={FACES.cobalt} />
          <Eyes x={38} y={61} />
          <path d="M41 74 q5 6 11 4" fill="none" stroke="var(--paper)" strokeWidth={1.6} strokeLinecap="round" />
        </g>
      </svg>
      {say && <Bubble>{say}</Bubble>}
    </span>
  );
}
