import type { Metadata } from "next";
import Link from "next/link";
import { tracks } from "@/content/benchIndex";
import { pill } from "@/components/ui/pill";
import { BlackBox, LayerStack, LensDuo, Mascot } from "@/components/intro/Doodles";
import { INTRO_ID, Sidebar } from "@/components/workbench/Sidebar";

// The Introduction: a short guide to VisualCon inside the app, with the sidebar still beside it. Unlike the
// home page (which sells the idea to a newcomer), this is the manual: what it is, why, and how to use a
// figure page, part by part.

export const metadata: Metadata = { title: "Introduction — VisualCon" };

const SECTIONS = [
  { id: "what", title: "What VisualCon is" },
  { id: "why", title: "Why it exists" },
  { id: "page", title: "How a figure page works" },
  { id: "lenses", title: "Two ways to read" },
  { id: "course", title: "How the course is organised" },
  { id: "start", title: "Where to start" },
];

// A figure page, sketched as labelled boxes. Numbers match the list under it.
function PageSketch() {
  const box = "relative rounded border-[1.5px] border-ink bg-paper";
  const tag = "absolute -left-2 -top-2 grid size-5 place-items-center rounded-full bg-cobalt-bright font-mono text-[10px] font-bold text-white";
  return (
    <div aria-hidden className="grid h-56 grid-cols-[18%_30%_1fr] gap-2 rounded-md border-[1.5px] border-ink/20 bg-tray p-3 sm:h-64">
      <div className={box}>
        <span className={tag}>1</span>
        <div className="space-y-1.5 p-2 pt-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-1">
              <span className="size-1.5 rounded-full border border-ink" />
              <span className="h-1 flex-1 rounded bg-ink/20" />
            </div>
          ))}
        </div>
      </div>
      <div className="grid grid-rows-[1fr_auto] gap-2">
        <div className={box}>
          <span className={tag}>2</span>
          <div className="space-y-1 p-2 pt-4">
            <span className="block h-1.5 w-2/3 rounded bg-ink/40" />
            <span className="block h-1 rounded bg-ink/15" />
            <span className="block h-1 rounded bg-ink/15" />
            <span className="block h-1 w-4/5 rounded bg-ink/15" />
            <span className="mt-2 block h-3 w-12 rounded-full bg-ink" />
          </div>
        </div>
        <div className={`${box} h-10`}>
          <span className={tag}>5</span>
          <span className="m-2 block h-1 w-3/4 rounded bg-ink/15" />
        </div>
      </div>
      <div className="grid grid-rows-[1fr_auto] gap-2">
        <div className={`${box} grid place-items-center`}>
          <span className={tag}>3</span>
          <span className="block size-16 rotate-45 skew-x-12 rounded-sm border-[1.5px] border-ink bg-cobalt-bright/20" />
        </div>
        <div className={`${box} h-6`}>
          <span className={tag}>4</span>
        </div>
      </div>
    </div>
  );
}

const PARTS = [
  {
    n: 1,
    name: "The course",
    text: "The sidebar shows every figure in the track and which one you're on, with how far through its lesson you are. Fold it to just numbers with ‹ Fold (or Ctrl+B).",
  },
  {
    n: 2,
    name: "The lesson",
    text: "Short texts, one idea at a time. Read one, press Continue. Some steps ask you a question first; the next step explains the answer either way.",
  },
  {
    n: 3,
    name: "The machine",
    text: "A 3D model of the idea. The parts the text talks about light up. Click the empty bench to pull the machine apart and see its layers; drag sideways to turn it.",
  },
  {
    n: 4,
    name: "The readings",
    text: "Live numbers for what's happening right now, like how many jobs are waiting or what has printed so far.",
  },
  {
    n: 5,
    name: "Your turn",
    text: "Below the lesson: change the code yourself and watch the machine react. The best way to check you've got it.",
  },
];

// A section of the guide; `art` is an optional doodle shown beside the text (below it on a phone).
function Section({ id, title, art, children }: { id: string; title: string; art?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-8 border-t-[1.5px] border-ink/15 pt-8">
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:gap-10">
        <div className="min-w-0 flex-1">
          <h2 id={`${id}-title`} className="text-xl font-semibold tracking-tight">
            {title}
          </h2>
          <div className="mt-3 space-y-3 text-sm leading-relaxed">{children}</div>
        </div>
        {art && <div className="flex shrink-0 justify-center md:w-60">{art}</div>}
      </div>
    </section>
  );
}

export default function IntroPage() {
  const foundations = tracks[0];
  const figureCount = foundations.sections.reduce((n, s) => n + s.figures.length, 0);

  return (
    <div className="grid min-h-screen grid-cols-[minmax(0,1fr)] content-start lg:grid-cols-[272px_minmax(0,1fr)] lg:folded:grid-cols-[64px_minmax(0,1fr)]">
      <Sidebar activeId={INTRO_ID} />

      {/* The guide fills the space beside the sidebar, with its "On this page" list on the right edge. */}
      <main className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-12 p-4 lg:p-8 xl:grid-cols-[minmax(0,1fr)_220px]">
        <article className="flex min-w-0 flex-col gap-8">
          <header className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="font-mono text-xs text-ink-muted">Introduction · 3 min read</p>
              <h1 className="mt-1 text-3xl font-semibold leading-tight tracking-tight">Welcome to VisualCon</h1>
              <p className="mt-2 text-base leading-snug text-ink-muted">
                A quick guide: what this is, why it exists, and how to get the most out of each figure.
              </p>
            </div>
            <div className="shrink-0">
              <Mascot say="hi! I'm a cube." />
            </div>
          </header>

          <Section id="what" title="What VisualCon is">
            <p>
              VisualCon explains <strong>how things on the web work</strong>, using small 3D machines instead of long text.
              Each idea gets one figure: a short lesson on one side, and a machine on the other that shows the idea happening.
            </p>
            <p>
              It aims for the <strong>big picture</strong>, not every detail. After a figure you should be able to picture how
              the thing works and explain it in a sentence. The fine print can come later.
            </p>
          </Section>

          <Section id="why" title="Why it exists" art={<BlackBox />}>
            <p>
              Today anyone can get working code in seconds from an AI tool. But that code is often a{" "}
              <strong>black box</strong>: it works until it doesn&apos;t, and then it&apos;s hard to tell why, or to ask for the
              right fix.
            </p>
            <p>
              Docs and videos explain these ideas with a lot of words. VisualCon shows them instead: you watch the parts move,
              pull them apart, and change them yourself. A picture you can play with is easier to remember than a paragraph.
            </p>
          </Section>

          <Section id="page" title="How a figure page works">
            <p>Every figure page has the same five parts:</p>
            <PageSketch />
            <ol className="space-y-3">
              {PARTS.map(({ n, name, text }) => (
                <li key={n} className="flex gap-3">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-cobalt-bright font-mono text-[11px] font-bold text-white">
                    {n}
                  </span>
                  <span>
                    <strong>{name}.</strong> {text}
                  </span>
                </li>
              ))}
            </ol>
          </Section>

          <Section id="lenses" title="Two ways to read" art={<LensDuo />}>
            <p>
              At the top of every figure there&apos;s a <strong>vibe / code</strong> switch. It changes how everything is told,
              not what is taught:
            </p>
            <ul className="space-y-2">
              <li>
                <strong className="text-terminal">vibe</strong> explains with an everyday picture. The event loop becomes a
                kitchen, with one chef and a rail of order tickets.
              </li>
              <li>
                <strong className="text-cobalt-bright">code</strong> uses the real names: call stack, task queue, microtask
                queue.
              </li>
            </ul>
            <p>Start with whichever feels easier, then flip it to connect the picture to the real words.</p>
          </Section>

          <Section id="course" title="How the course is organised" art={<LayerStack />}>
            <p>
              Lessons are grouped in three levels: a <strong>track</strong> is a whole course, each track has a few{" "}
              <strong>parts</strong>, and each part has one or more <strong>figures</strong>.
            </p>
            <div className="rounded-md border-[1.5px] border-ink p-4">
              <p className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">Track</p>
              <p className="font-semibold">
                {foundations.title} <span className="font-mono text-[11px] font-normal text-ink-muted">· {figureCount} figures · open now</span>
              </p>
              <ul className="mt-2 space-y-1 border-l-[1.5px] border-ink/20 pl-3">
                {foundations.sections.map((s) => (
                  <li key={s.name}>
                    <span className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">{s.kicker} · </span>
                    {s.name}
                  </li>
                ))}
              </ul>
            </div>
            <p className="text-ink-muted">
              Foundations comes first because everything else builds on it. Later tracks (libraries, frameworks, the backend)
              will be explained the same simple way.
            </p>
          </Section>

          <Section id="start" title="Where to start" art={<Mascot say="let's go!" size={88} />}>
            <p>
              Go in order: each figure assumes the ones before it. It takes a few minutes each, and you can leave and come back.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href="/fig/browser" className={pill("on", "px-5 py-2 text-sm hover:border-cobalt hover:bg-cobalt")}>
                Start with Fig. 01 · The Browser Chassis →
              </Link>
            </div>
          </Section>
        </article>

        {/* On wide screens: the page's sections, for jumping around. */}
        <nav aria-label="On this page" className="hidden xl:block">
          <div className="sticky top-8">
            <p className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">On this page</p>
            <ul className="mt-2 space-y-1.5 border-l-[1.5px] border-ink/15">
              {SECTIONS.map(({ id, title }) => (
                <li key={id}>
                  <a href={`#${id}`} className="-ml-[1.5px] block border-l-[1.5px] border-transparent pl-3 text-xs text-ink-muted hover:border-ink hover:text-ink">
                    {title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </main>
    </div>
  );
}
