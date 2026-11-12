// Small isometric doodles for the Introduction page: a bit of fun in the machines' own style.
// Pure SVG, drawn from one cube helper; the loops live in globals.css (.vc-*) and stop for reduced motion.
// Every colour is a theme token, so they work in light and dark.

type Faces = { top: string; left: string; right: string };

// An isometric block: `s` is half its width (so its top face is 2s by s), `h` its height, with the middle
// of its top face at (cx, cy).
function Cube({ cx, cy, s, h, faces, shade = true }: { cx: number; cy: number; s: number; h: number; faces: Faces; shade?: boolean }) {
  const top = `${cx},${cy - s / 2} ${cx + s},${cy} ${cx},${cy + s / 2} ${cx - s},${cy}`;
  const left = `${cx - s},${cy} ${cx},${cy + s / 2} ${cx},${cy + s / 2 + h} ${cx - s},${cy + h}`;
  const right = `${cx},${cy + s / 2} ${cx + s},${cy} ${cx + s},${cy + h} ${cx},${cy + s / 2 + h}`;
  const line = { stroke: "var(--ink)", strokeWidth: 1.5, strokeLinejoin: "round" as const };
  return (
    <g>
      <polygon points={left} fill={faces.left} {...line} />
      <polygon points={right} fill={faces.right} {...line} />
      {/* The far side sits in shadow: a dark veil, dark in both themes. */}
      {shade && <polygon points={right} fill="var(--slab)" opacity={0.3} />}
      <polygon points={top} fill={faces.top} {...line} />
    </g>
  );
}

const PAPER: Faces = { top: "var(--paper)", left: "var(--tray)", right: "var(--tray)" };
const COBALT: Faces = { top: "var(--cobalt-bright)", left: "var(--cobalt)", right: "var(--cobalt)" };

// A pair of googly eyes on a block's left face, centred at (x, y). They blink now and then.
function Eyes({ x, y }: { x: number; y: number }) {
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

function Bubble({ children }: { children: React.ReactNode }) {
  return (
    <span className="relative rounded-md border-[1.5px] border-ink bg-paper px-2 py-1 font-mono text-[11px] whitespace-nowrap">
      {children}
      <span aria-hidden className="absolute -left-[6px] top-1/2 size-2.5 -translate-y-1/2 rotate-45 border-b-[1.5px] border-l-[1.5px] border-ink bg-paper" />
    </span>
  );
}

// The mascot: a cobalt block with googly eyes, hopping on the spot.
export function Mascot({ say, size = 112 }: { say?: string; size?: number }) {
  return (
    <span className="inline-flex items-center gap-3">
      <svg viewBox="0 0 120 124" width={size} height={(size * 124) / 120} aria-hidden>
        <ellipse className="vc-shadow" cx={60} cy={112} rx={30} ry={6} fill="var(--ink)" opacity={0.25} />
        <g className="vc-hop">
          <Cube cx={60} cy={40} s={32} h={34} faces={COBALT} />
          <Eyes x={38} y={61} />
          <path d="M41 74 q5 6 11 4" fill="none" stroke="var(--paper)" strokeWidth={1.6} strokeLinecap="round" />
        </g>
      </svg>
      {say && <Bubble>{say}</Bubble>}
    </span>
  );
}

// Text on a face is drawn flat, then skewed onto it: skewY(±26.565°) shifts each point by half its x.

// A black box with a question mark. Every few seconds its lid pops up to peek at what's inside.
export function BlackBox() {
  const dark: Faces = { top: "var(--slab)", left: "var(--slab)", right: "var(--slab)" };
  const lid = "70,32 106,50 70,68 34,50";
  return (
    <svg viewBox="0 0 140 130" width={150} height={139} role="img" aria-label="A black box, peeking at what's inside">
      <ellipse cx={70} cy={118} rx={44} ry={7} fill="var(--ink)" opacity={0.15} />
      <Cube cx={70} cy={50} s={36} h={40} faces={dark} shade={false} />
      {/* What's inside, seen only while the lid is up. */}
      <polygon points={lid} fill="var(--ink)" opacity={0.6} />
      <path d="M70 41 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5z" fill="var(--warning)" />
      <text x={52} y={62} transform="skewY(26.565)" className="fill-warning font-sans text-[26px] font-bold" textAnchor="middle">
        ?
      </text>
      <g className="vc-lid">
        <polygon points="70,35 106,53 70,71 34,53" fill="var(--slab)" stroke="var(--ink-muted)" strokeWidth={1.2} strokeLinejoin="round" />
        <polygon points={lid} fill="var(--slab)" stroke="var(--ink-muted)" strokeWidth={1.2} strokeLinejoin="round" />
      </g>
    </svg>
  );
}

// The two lenses as two blocks: one in a chef's hat (vibe), one in nerd glasses with braces (code).
export function LensDuo() {
  return (
    <svg viewBox="0 0 220 140" width={220} height={140} role="img" aria-label="Two blocks: one in a chef's hat for vibe, one in glasses for code">
      {/* vibe: chef's hat, a little proud of it */}
      <Cube cx={60} cy={62} s={26} h={28} faces={PAPER} />
      <g className="vc-wobble">
        <rect x={49} y={46} width={22} height={10} rx={1.5} fill="var(--paper)" stroke="var(--ink)" strokeWidth={1.4} />
        <circle cx={51} cy={42} r={7} fill="var(--paper)" stroke="var(--ink)" strokeWidth={1.4} />
        <circle cx={69} cy={42} r={7} fill="var(--paper)" stroke="var(--ink)" strokeWidth={1.4} />
        <circle cx={60} cy={37} r={8.5} fill="var(--paper)" stroke="var(--ink)" strokeWidth={1.4} />
        <rect x={50} y={45} width={20} height={4} fill="var(--paper)" />
      </g>
      <g className="vc-blink">
        <circle cx={42} cy={76} r={2} fill="var(--ink)" />
        <circle cx={52} cy={81} r={2} fill="var(--ink)" />
      </g>
      <text x={60} y={132} textAnchor="middle" className="fill-terminal font-mono text-[11px] font-bold">
        vibe
      </text>

      {/* code: glasses on, braces showing */}
      <Cube cx={160} cy={62} s={26} h={28} faces={PAPER} />
      <g fill="none" stroke="var(--ink)" strokeWidth={1.5}>
        <circle cx={142} cy={76} r={5} />
        <circle cx={154} cy={82} r={5} />
        <path d="M147 78.5 l2 1" />
      </g>
      <g className="vc-blink">
        <circle cx={142} cy={76} r={1.6} fill="var(--ink)" />
        <circle cx={154} cy={82} r={1.6} fill="var(--ink)" />
      </g>
      <text x={173} y={171} transform="skewY(-26.565)" textAnchor="middle" className="fill-cobalt-bright font-mono text-[13px] font-bold">
        {"{ }"}
      </text>
      <text x={160} y={132} textAnchor="middle" className="fill-cobalt-bright font-mono text-[11px] font-bold">
        code
      </text>
    </svg>
  );
}

// HTML, CSS and JS as three slabs. Hover and they pull apart, like a figure's exploded view.
export function LayerStack() {
  const slab = (cy: number, fill: string) => <Cube cx={78} cy={cy} s={52} h={7} faces={{ top: fill, left: "var(--tray)", right: "var(--tray)" }} />;
  const layers = [
    { lift: "", cy: 96, fill: "var(--cobalt-bright)", label: "HTML", tone: "fill-cobalt-bright" },
    { lift: "group-hover/stack:-translate-y-3", cy: 84, fill: "var(--warning)", label: "CSS", tone: "fill-warning" },
    { lift: "group-hover/stack:-translate-y-6", cy: 72, fill: "var(--terminal)", label: "JS", tone: "fill-terminal" },
  ];
  return (
    <figure className="group/stack inline-flex cursor-default flex-col items-center">
      <svg viewBox="0 0 200 140" width={200} height={140} role="img" aria-label="HTML, CSS and JavaScript as three stacked layers">
        <ellipse cx={78} cy={118} rx={56} ry={8} fill="var(--ink)" opacity={0.12} />
        {layers.map(({ lift, cy, fill, label, tone }) => (
          <g key={label} className={`transition-transform duration-500 ease-out ${lift}`}>
            {slab(cy, fill)}
            <line x1={130} y1={cy} x2={148} y2={cy} stroke="var(--ink)" strokeWidth={1.2} />
            <text x={152} y={cy + 4} className={`${tone} font-mono text-[11px] font-bold`}>
              {label}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="font-mono text-[10px] text-ink-muted">hover to pull it apart</figcaption>
    </figure>
  );
}

// What VisualCon does, for any topic: a box with its lid knocked off and its insides floating up in
// layers, each labelled with what you'll come away knowing. Not tied to any one subject.
export function ExplodedBox() {
  const layers = [
    { cy: 128, label: "what it is", top: "var(--paper)", delay: "0s" },
    { cy: 92, label: "how it works", top: "var(--cobalt-bright)", delay: "0.3s" },
    { cy: 56, label: "why it matters", top: "var(--paper)", delay: "0.6s" },
  ];
  return (
    <svg viewBox="0 0 330 270" className="h-auto w-full max-w-sm" role="img" aria-label="A box with its lid off and its insides floating out in three layers: what it is, how it works, why it matters">
      <ellipse cx={120} cy={250} rx={84} ry={11} fill="var(--ink)" opacity={0.12} />
      {/* The box, open: its inside shows dark through the top. */}
      <Cube cx={120} cy={176} s={66} h={50} faces={PAPER} />
      <polygon points="120,148 176,176 120,204 64,176" fill="var(--slab)" opacity={0.75} />

      {/* The lid, knocked off to one side and still rocking. */}
      {/* Placed by the outer group, rocked by the inner one: a CSS animation replaces an element's own
          transform, so the two can't share an element. */}
      <g transform="translate(252 206) rotate(-14)">
        <g className="vc-wobble">
          <polygon points="0,-18 36,0 0,18 -36,0" fill="var(--tray)" stroke="var(--ink)" strokeWidth={1.5} strokeLinejoin="round" />
          <polygon points="-36,0 0,18 36,0 36,5 0,23 -36,5" fill="var(--slab)" opacity={0.6} />
        </g>
      </g>

      {/* The insides, floating up out of it, each gently bobbing. */}
      {layers.map(({ cy, label, top, delay }) => (
        <g key={label} className="vc-hop" style={{ animationDelay: delay }}>
          <Cube cx={120} cy={cy} s={56} h={6} faces={{ top, left: "var(--tray)", right: "var(--tray)" }} />
          <line x1={176} y1={cy} x2={204} y2={cy} stroke="var(--ink)" strokeWidth={1.5} />
          <text x={210} y={cy + 4} className="fill-ink font-mono text-[12px]">
            {label}
          </text>
        </g>
      ))}
    </svg>
  );
}
