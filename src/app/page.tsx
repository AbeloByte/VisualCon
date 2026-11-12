import Link from "next/link";
import { tracks } from "@/content/benchIndex";
import { isBuilt } from "@/figures/registry";
import {
    BlackBox,
    ExplodedBox,
    LensDuo,
    Mascot,
} from "@/components/illustrations";
import { Logo } from "@/components/brand/Logo";
import { pill } from "@/components/ui/pill";
import { ThemeToggle } from "@/components/workbench/ThemeSwitch";

// The front door: what VisualCon is, who it's for, how a lesson works, and the course itself, so someone
// arriving from a shared link knows what they're looking at before they open a figure.

const FIRST = "/fig/browser";

const AUDIENCE = [
    {
        who: "You ship with AI",
        why: "Claude, Cursor , codex or anyother coding agents writes the code. But we are missing how things works underneath.",
    },
    {
        who: "You think in pictures",
        why: "Designers and no-code builders moving to code: every idea is a machine you can see and turn, not a wall of text.",
    },
    {
        who: "You're starting out",
        why: "New to code? No experience needed. You get the general idea first, the details can come later.",
    },
];

const LESSON = [
    {
        n: "1",
        title: "Read one idea",
        body: "A short text explains one thing at a time in plain words: what it is, and why it exists.",
    },
    {
        n: "2",
        title: "Watch the machine",
        body: "The 3D machine beside it shows exactly what the text describes. The parts in play light up; pull it apart to see inside.",
    },
    {
        n: "3",
        title: "Try it yourself",
        body: "Edit real code, predict what happens, then run it on the machine and see if you were right.",
    },
];

export default function Home() {
    const track = tracks[0];

    return (
        <div className="min-h-screen">
            {/* Pinned to the top while you scroll: solid paper behind it and a hairline under it, so the page
          slides cleanly underneath. */}
            <header className="sticky top-0 z-40 border-b-[1.5px] border-ink/15 bg-paper">
                <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-8">
                    <Logo />
                    <div className="flex items-center gap-2">
                        <ThemeToggle />
                        <Link href={FIRST} className={pill("off")}>
                            Open the course
                        </Link>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-5xl px-4 pb-20 sm:px-8">
                {/* What it is */}
                <section className="grid items-center gap-10 py-12 md:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] md:py-20">
                    <div>
                        <p className="font-mono text-xs uppercase tracking-widest text-cobalt-bright">
                            How tech works, made simple
                        </p>
                        <h1 className="mt-3 text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">
                            See how the web works. The simple version.
                        </h1>
                        <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-muted">
                            VisualCon explains the ideas behind the web as small
                            3D machines you can step through and take apart. No
                            deep dives, no wall of jargon: just the big picture
                            of how each thing works, one idea at a time, clear
                            enough to picture in your head.
                        </p>
                        <div className="mt-8 flex flex-wrap items-center gap-3">
                            <Link
                                href={FIRST}
                                className={pill(
                                    "on",
                                    "px-5 py-2 text-sm hover:border-cobalt hover:bg-cobalt",
                                )}
                            >
                                Start with Fig. 01 →
                            </Link>
                            <a
                                href="#course"
                                className="font-mono text-xs text-ink-muted underline underline-offset-4 hover:text-ink"
                            >
                                See what&apos;s in the course
                            </a>
                        </div>
                        <p className="mt-4 font-mono text-[11px] text-ink-muted">
                            Free · no sign-up · works on your phone
                        </p>
                    </div>
                    <div className="flex justify-center">
                        <div className="flex w-full max-w-sm flex-col items-center">
                            <ExplodedBox />
                            <div className="self-end">
                                <Mascot say="let's look inside!" size={84} />
                            </div>
                        </div>
                    </div>
                </section>

                {/* Who it's for */}
                <section
                    aria-labelledby="who"
                    className="border-t-[1.5px] border-ink/15 py-12"
                >
                    <h2
                        id="who"
                        className="font-mono text-xs uppercase tracking-widest text-ink-muted"
                    >
                        Who it&apos;s for
                    </h2>
                    <div className="mt-6 flex flex-col gap-8 md:flex-row md:items-center">
                        <ul className="grid flex-1 gap-6 sm:grid-cols-3">
                            {AUDIENCE.map(({ who, why }) => (
                                <li key={who}>
                                    <p className="text-base font-semibold">
                                        {who}
                                    </p>
                                    <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                                        {why}
                                    </p>
                                </li>
                            ))}
                        </ul>
                        <div className="flex shrink-0 justify-center">
                            <BlackBox />
                        </div>
                    </div>
                </section>

                {/* How a lesson works */}
                <section
                    aria-labelledby="how"
                    className="border-t-[1.5px] border-ink/15 py-12"
                >
                    <h2
                        id="how"
                        className="font-mono text-xs uppercase tracking-widest text-ink-muted"
                    >
                        How a lesson works
                    </h2>
                    <ol className="mt-6 grid gap-4 sm:grid-cols-3">
                        {LESSON.map(({ n, title, body }) => (
                            <li
                                key={n}
                                className="rounded-md border-[1.5px] border-ink p-5"
                            >
                                <span className="grid size-8 place-items-center rounded-full bg-cobalt-bright font-mono text-xs font-bold text-white">
                                    {n}
                                </span>
                                <p className="mt-4 text-base font-semibold">
                                    {title}
                                </p>
                                <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                                    {body}
                                </p>
                            </li>
                        ))}
                    </ol>
                </section>

                {/* Two ways to read */}
                <section
                    aria-labelledby="lens"
                    className="border-t-[1.5px] border-ink/15 py-12"
                >
                    <h2
                        id="lens"
                        className="font-mono text-xs uppercase tracking-widest text-ink-muted"
                    >
                        Two ways to read every lesson
                    </h2>
                    <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="max-w-2xl text-sm leading-relaxed text-ink-muted">
                            Flip the switch at the top of any lesson. Same idea,
                            told with the real terms or with an everyday
                            picture.
                        </p>
                        <div className="flex shrink-0 justify-center">
                            <LensDuo />
                        </div>
                    </div>
                    <div className="mt-6 grid gap-4 sm:grid-cols-2">
                        <figure className="rounded-md border-[1.5px] border-ink p-5">
                            <figcaption className="font-mono text-[10px] uppercase tracking-widest text-cobalt-bright">
                                Code lens
                            </figcaption>
                            <blockquote className="mt-2 text-sm leading-relaxed">
                                The <strong>event loop</strong> runs the next
                                waiting callback only when the{" "}
                                <strong>call stack</strong> is empty, and it
                                always empties the{" "}
                                <strong>microtask queue</strong> first.
                            </blockquote>
                        </figure>
                        <figure className="rounded-md border-[1.5px] border-ink p-5">
                            <figcaption className="font-mono text-[10px] uppercase tracking-widest text-terminal">
                                Vibe lens
                            </figcaption>
                            <blockquote className="mt-2 text-sm leading-relaxed">
                                The <strong>expediter</strong> hands the chef
                                the next ticket only when the chef&apos;s hands
                                are free, and always clears the{" "}
                                <strong>rush rail</strong> first.
                            </blockquote>
                        </figure>
                    </div>
                </section>

                {/* The course */}
                <section
                    id="course"
                    aria-labelledby="course-title"
                    className="scroll-mt-24 border-t-[1.5px] border-ink/15 py-12"
                >
                    <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
                        The course
                    </p>
                    <h2
                        id="course-title"
                        className="mt-2 text-2xl font-semibold tracking-tight"
                    >
                        {track.title}
                    </h2>
                    <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink-muted">
                        Where everything starts: what happens between typing a
                        URL and seeing a page, in plain steps. More tracks
                        (libraries, frameworks, the backend) come later,
                        explained the same simple way.
                    </p>

                    <div className="mt-8 grid gap-x-6 gap-y-8 sm:grid-cols-2">
                        {track.sections.map((section) => (
                            <div key={section.name}>
                                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-ink-muted">
                                    {section.kicker} · {section.tag}
                                </p>
                                <p className="text-base font-semibold">
                                    {section.name}
                                </p>
                                <ul className="mt-3 grid gap-3">
                                    {section.figures.map((fig) => (
                                        <li key={fig.id}>
                                            <Link
                                                href={`/fig/${fig.id}`}
                                                className="group flex items-center gap-4 rounded-md border-[1.5px] border-ink p-4 outline-none transition-colors hover:bg-ink/5 focus-visible:ring-2 focus-visible:ring-cobalt-bright"
                                            >
                                                <span className="grid size-10 shrink-0 place-items-center rounded-full border-[1.5px] border-ink font-mono text-xs">
                                                    {fig.number}
                                                </span>
                                                <span className="min-w-0 flex-1">
                                                    <span className="block text-sm font-semibold">
                                                        {fig.title}
                                                    </span>
                                                    <span className="block font-mono text-[11px] text-ink-muted">
                                                        {isBuilt(fig.id)
                                                            ? fig.subtitle
                                                            : "coming soon"}
                                                    </span>
                                                </span>
                                                <span
                                                    aria-hidden
                                                    className="font-mono text-sm transition-transform group-hover:translate-x-1"
                                                >
                                                    →
                                                </span>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>

                    <div className="mt-10 flex flex-wrap items-center gap-6">
                        <Link
                            href={FIRST}
                            className={pill(
                                "on",
                                "px-5 py-2 text-sm hover:border-cobalt hover:bg-cobalt",
                            )}
                        >
                            Start with Fig. 01 →
                        </Link>
                        <Mascot say="let's go!" size={72} />
                    </div>
                </section>
            </main>

            <footer className="border-t-[1.5px] border-ink/15">
                <p className="mx-auto max-w-5xl px-4 py-6 font-mono text-[11px] text-ink-muted sm:px-8">
                    VisualCon · Foundations track · Made to be taken apart.
                </p>
            </footer>
        </div>
    );
}
