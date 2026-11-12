import type { Metadata } from "next";
import Link from "next/link";
import { Bubble, BlackBox, Cube, ExplodedBox, FACES, LayerStack, LensDuo, Mascot, Shadow, Slab } from "@/components/illustrations";
import { Logo } from "@/components/brand/Logo";

// Every illustration on the site, in light and dark side by side: the place to review the set and check a
// new drawing matches. Not linked from anywhere and kept out of search.

export const metadata: Metadata = { title: "Illustrations — VisualCon", robots: { index: false, follow: false } };

type Item = { name: string; where: string; art: React.ReactNode };

const KIT: Item[] = [
  {
    name: "Cube",
    where: "The building block. Faces: paper, cobalt, dark.",
    art: (
      <svg viewBox="0 0 240 110" width={240} height={110} aria-hidden>
        <Shadow cx={50} cy={96} rx={30} ry={5} />
        <Cube cx={50} cy={30} s={26} h={28} faces={FACES.paper} />
        <Shadow cx={120} cy={96} rx={30} ry={5} />
        <Cube cx={120} cy={30} s={26} h={28} faces={FACES.cobalt} />
        <Shadow cx={190} cy={96} rx={30} ry={5} />
        <Cube cx={190} cy={30} s={26} h={28} faces={FACES.dark} shade={false} />
      </svg>
    ),
  },
  {
    name: "Slab",
    where: "A thin cube: layers, lids, trays.",
    art: (
      <svg viewBox="0 0 200 110" width={200} height={110} aria-hidden>
        <Shadow cx={100} cy={96} rx={60} ry={8} />
        <Slab cx={100} cy={70} s={56} />
        <Slab cx={100} cy={50} s={56} top="var(--cobalt-bright)" />
        <Slab cx={100} cy={30} s={56} top="var(--warning)" />
      </svg>
    ),
  },
  { name: "Bubble", where: "What a character says, beside it.", art: <Bubble>hello there</Bubble> },
];

const SCENES: Item[] = [
  { name: "Mascot", where: "Home hero, Introduction header and footer. Hops and blinks.", art: <Mascot say="hi! I'm a cube." /> },
  { name: "Exploded box", where: "Home hero: what VisualCon does, for any topic.", art: <ExplodedBox /> },
  { name: "Black box", where: "Home “Who it's for”, Introduction “Why it exists”. The lid peeks.", art: <BlackBox /> },
  { name: "Lens duo", where: "Home and Introduction: the vibe / code switch.", art: <LensDuo /> },
  { name: "Layer stack", where: "Introduction: the Foundations track. Pulls apart on hover.", art: <LayerStack /> },
];

// One illustration in both themes. Each panel sets its own theme, so its colours don't follow the page's.
function Specimen({ name, where, art }: Item) {
  return (
    <li className="rounded-md border-[1.5px] border-ink/20 p-4">
      <div className="mb-3 flex flex-wrap items-baseline gap-x-3">
        <h3 className="text-sm font-semibold">{name}</h3>
        <p className="font-mono text-[11px] text-ink-muted">{where}</p>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {(["light", "dark"] as const).map((theme) => (
          <div key={theme} data-theme={theme} className="relative grid min-h-48 place-items-center rounded-md bg-paper p-6 text-ink">
            <span className="absolute left-2 top-2 font-mono text-[10px] uppercase tracking-widest text-ink-muted">{theme}</span>
            {art}
          </div>
        ))}
      </div>
    </li>
  );
}

export default function IllustrationsPage() {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 flex items-center justify-between border-b-[1.5px] border-ink/15 bg-paper px-4 py-4 sm:px-8">
        <Link href="/" aria-label="VisualCon home">
          <Logo />
        </Link>
        <p className="font-mono text-[11px] text-ink-muted">Illustrations · internal</p>
      </header>
      <main className="px-4 py-8 sm:px-8">
        <h1 className="text-3xl font-semibold tracking-tight">Illustrations</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
          Every drawing on the site, in both themes. All are built from the kit in <code>src/components/illustrations</code>:
          isometric, ink outlines, theme colours only, gentle motion that stops for reduced motion.
        </p>

        <h2 className="mt-10 font-mono text-xs uppercase tracking-widest text-ink-muted">The kit</h2>
        <ul className="mt-3 grid gap-4">
          {KIT.map((item) => (
            <Specimen key={item.name} {...item} />
          ))}
        </ul>

        <h2 className="mt-10 font-mono text-xs uppercase tracking-widest text-ink-muted">Scenes</h2>
        <ul className="mt-3 grid gap-4">
          {SCENES.map((item) => (
            <Specimen key={item.name} {...item} />
          ))}
        </ul>
      </main>
    </div>
  );
}
