import { Cube, FaceText, FACES, LINE, Shadow, Slab } from "./kit";

// Scenes built from the kit, each for a particular place on the site. The gallery at /illustrations shows
// them all, in light and dark.

// A black box with a question mark. Every few seconds its lid pops up to peek at what's inside.
// Used for: "why VisualCon exists" (code as a black box).
export function BlackBox() {
  const lid = "70,32 106,50 70,68 34,50";
  const lidLine = { stroke: "var(--ink-muted)", strokeWidth: 1.2, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 140 130" width={150} height={139} role="img" aria-label="A black box, peeking at what's inside">
      <Shadow cx={70} cy={118} rx={44} ry={7} />
      <Cube cx={70} cy={50} s={36} h={40} faces={FACES.dark} shade={false} />
      {/* What's inside, seen only while the lid is up. */}
      <polygon points={lid} fill="var(--ink)" opacity={0.6} />
      <path d="M70 41 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5z" fill="var(--warning)" />
      <FaceText x={52} y={79} face="left" className="fill-warning font-sans text-[26px] font-bold">
        ?
      </FaceText>
      <g className="vc-lid">
        <polygon points="70,35 106,53 70,71 34,53" fill="var(--slab)" {...lidLine} />
        <polygon points={lid} fill="var(--slab)" {...lidLine} />
      </g>
    </svg>
  );
}

// The two lenses as two blocks: one in a chef's hat (vibe), one in nerd glasses with braces (code).
// Used for: explaining the vibe / code switch.
export function LensDuo() {
  const hat = { fill: "var(--paper)", stroke: "var(--ink)", strokeWidth: 1.4 };
  return (
    <svg viewBox="0 0 220 140" width={220} height={140} role="img" aria-label="Two blocks: one in a chef's hat for vibe, one in glasses for code">
      {/* vibe: chef's hat, a little proud of it */}
      <Cube cx={60} cy={62} s={26} h={28} faces={FACES.paper} />
      <g className="vc-wobble">
        <rect x={49} y={46} width={22} height={10} rx={1.5} {...hat} />
        <circle cx={51} cy={42} r={7} {...hat} />
        <circle cx={69} cy={42} r={7} {...hat} />
        <circle cx={60} cy={37} r={8.5} {...hat} />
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
      <Cube cx={160} cy={62} s={26} h={28} faces={FACES.paper} />
      <g fill="none" {...LINE}>
        <circle cx={142} cy={76} r={5} />
        <circle cx={154} cy={82} r={5} />
        <path d="M147 78.5 l2 1" />
      </g>
      <g className="vc-blink">
        <circle cx={142} cy={76} r={1.6} fill="var(--ink)" />
        <circle cx={154} cy={82} r={1.6} fill="var(--ink)" />
      </g>
      <FaceText x={173} y={80} face="right" className="fill-cobalt-bright font-mono text-[13px] font-bold">
        {"{ }"}
      </FaceText>
      <text x={160} y={132} textAnchor="middle" className="fill-cobalt-bright font-mono text-[11px] font-bold">
        code
      </text>
    </svg>
  );
}

// HTML, CSS and JS as three slabs. Hover and they pull apart, like a figure's exploded view.
// Used for: the Foundations track.
export function LayerStack() {
  const layers = [
    { lift: "", cy: 96, fill: "var(--cobalt-bright)", label: "HTML", tone: "fill-cobalt-bright" },
    { lift: "group-hover/stack:-translate-y-3", cy: 84, fill: "var(--warning)", label: "CSS", tone: "fill-warning" },
    { lift: "group-hover/stack:-translate-y-6", cy: 72, fill: "var(--terminal)", label: "JS", tone: "fill-terminal" },
  ];
  return (
    <figure className="group/stack inline-flex cursor-default flex-col items-center">
      <svg viewBox="0 0 200 140" width={200} height={140} role="img" aria-label="HTML, CSS and JavaScript as three stacked layers">
        <Shadow cx={78} cy={118} rx={56} ry={8} opacity={0.12} />
        {layers.map(({ lift, cy, fill, label, tone }) => (
          <g key={label} className={`transition-transform duration-500 ease-out ${lift}`}>
            <Slab cx={78} cy={cy} s={52} h={7} top={fill} />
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
// layers, each labelled with what you'll come away knowing. Used for: the home page hero.
export function ExplodedBox() {
  const layers = [
    { cy: 128, label: "what it is", top: "var(--paper)", delay: "0s" },
    { cy: 92, label: "how it works", top: "var(--cobalt-bright)", delay: "0.3s" },
    { cy: 56, label: "why it matters", top: "var(--paper)", delay: "0.6s" },
  ];
  return (
    <svg
      viewBox="0 0 330 270"
      className="h-auto w-full max-w-sm"
      role="img"
      aria-label="A box with its lid off and its insides floating out in three layers: what it is, how it works, why it matters"
    >
      <Shadow cx={120} cy={250} rx={84} ry={11} opacity={0.12} />
      {/* The box, open: its inside shows dark through the top. */}
      <Cube cx={120} cy={176} s={66} h={50} faces={FACES.paper} />
      <polygon points="120,148 176,176 120,204 64,176" fill="var(--slab)" opacity={0.75} />

      {/* The lid, knocked off to one side and still rocking: placed by the outer group, rocked by the inner. */}
      <g transform="translate(252 206) rotate(-14)">
        <g className="vc-wobble">
          <polygon points="0,-18 36,0 0,18 -36,0" fill="var(--tray)" {...LINE} />
          <polygon points="-36,0 0,18 36,0 36,5 0,23 -36,5" fill="var(--slab)" opacity={0.6} />
        </g>
      </g>

      {/* The insides, floating up out of it, each gently bobbing. */}
      {layers.map(({ cy, label, top, delay }) => (
        <g key={label} className="vc-hop" style={{ animationDelay: delay }}>
          <Slab cx={120} cy={cy} s={56} top={top} />
          <line x1={176} y1={cy} x2={204} y2={cy} stroke="var(--ink)" strokeWidth={1.5} />
          <text x={210} y={cy + 4} className="fill-ink font-mono text-[12px]">
            {label}
          </text>
        </g>
      ))}
    </svg>
  );
}
