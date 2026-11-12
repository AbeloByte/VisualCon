import Link from "next/link";
import { trackOf } from "@/content/benchIndex";
import type { FigureRef, FigureSection } from "@/content/types";
import { isBuilt } from "@/figures/registry";
import { LogoMark } from "@/components/brand/Logo";
import { SidebarFold } from "./SidebarFold";
import { ThemeToggle } from "./ThemeSwitch";
import { TrackPanel } from "./TrackPanel";

// The course you're in, drawn as one path. The track's name sits at the top and folds the whole track
// away; one unbroken line runs down through it. Each part is a junction on the line, marked with a
// diamond in its colour, and each figure is a stop.
// Desktop, open (the default): parts and every figure with its number, name and subtitle. The figure
//   you're on sits on a soft cobalt card with a ringed stop and how far through its lesson you are.
//   With the track folded, only that figure stays, so you still see where you are.
// Desktop, folded sidebar: the line with numbered stops only.
// Phone: two rows across the top. The logo and the theme toggle, then the Introduction and numbered stops.

// Each part's colour, after the spec: cobalt for HTML structure, green for running JavaScript.
const TONE: Record<FigureSection["tag"], { mark: string; text: string }> = {
  Web: { mark: "bg-ink", text: "text-ink-muted" },
  HTML: { mark: "bg-cobalt-bright", text: "text-cobalt-bright" },
  CSS: { mark: "bg-warning", text: "text-warning" },
  JS: { mark: "bg-terminal", text: "text-terminal" },
};

// With the track folded: rows that step out of the open sidebar (but stay in the folded one).
const OUT_WHEN_TRACK_FOLDED = "lg:group-data-[collapsed=true]/track:hidden lg:folded:group-data-[collapsed=true]/track:block";

// Where the line meets a stop: the row's top padding plus half the marker, 22px. Written out in full so
// Tailwind sees the classes.
const FIRST_STOP = "top-0 lg:folded:top-[22px]"; // open, the part heading above already started the line
const LAST_STOP = "bottom-[calc(100%-22px)]";

// One row's piece of the line. Rows draw their own piece, so the line has no gaps between them.
// `ends` are position classes for where this piece starts and stops; by default it spans the whole row.
function Line({ ends = "top-0 bottom-0", dim = false }: { ends?: string; dim?: boolean }) {
  return (
    <span
      aria-hidden
      className={`absolute left-[15.25px] hidden w-[1.5px] lg:block lg:folded:left-1/2 lg:folded:-translate-x-1/2 ${OUT_WHEN_TRACK_FOLDED} ${ends} ${
        dim ? "bg-ink/15" : "bg-ink/30"
      }`}
    />
  );
}

// A part: a diamond on the line in the part's colour, its place in the track as a kicker with a rule
// running out to the edge, and its name. Open sidebar only.
function PartHeading({ section, first }: { section: FigureSection; first: boolean }) {
  const tone = TONE[section.tag];
  return (
    <li className="relative hidden pb-1 pt-5 lg:block lg:folded:hidden lg:group-data-[collapsed=true]/track:hidden">
      <Line ends={first ? "top-[34px] bottom-0" : undefined} />
      {/* The paper ring cuts the line around the diamond, so it reads as a junction rather than a bead. */}
      <span aria-hidden className={`absolute left-[12px] top-[30px] size-2 rotate-45 ring-4 ring-paper ${tone.mark}`} />
      <span className="block pl-[44px]">
        <span className="flex items-center gap-2">
          <span className={`font-mono text-[9px] font-bold uppercase tracking-[0.2em] ${tone.text}`}>{section.kicker}</span>
          <span aria-hidden className="h-px flex-1 bg-ink/15" />
          <span className="font-mono text-[9px] uppercase tracking-widest text-ink-muted">{section.tag}</span>
        </span>
        <span className="mt-0.5 block text-[13px] font-semibold leading-tight">{section.name}</span>
      </span>
    </li>
  );
}

type StopProps = { fig: FigureRef; active: boolean; first: boolean; last: boolean; progress?: React.ReactNode };

function Stop({ fig, active, first, last, progress }: StopProps) {
  const built = isBuilt(fig.id);
  const name = `Fig. ${fig.number} · ${fig.title}${built ? "" : " (soon)"}`;

  return (
    <li className={`relative flex items-center lg:block ${active ? "" : OUT_WHEN_TRACK_FOLDED}`}>
      {/* Phone: a short link between stops. */}
      {!first && <span aria-hidden className="mx-1 h-[1.5px] w-3 bg-ink/30 lg:hidden" />}
      {/* Open, the first part's heading starts the line; folded (no headings), the first stop does. */}
      <Line ends={`${first ? FIRST_STOP : "top-0"} ${last ? LAST_STOP : "bottom-0"}`} dim={!built} />

      <Link
        href={`/fig/${fig.id}`}
        aria-label={name}
        aria-current={active ? "page" : undefined}
        className={`group/stop relative flex items-start gap-3 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-cobalt-bright lg:-mr-2 lg:rounded-md lg:py-1.5 lg:pr-2 lg:folded:mr-0 lg:folded:rounded-full lg:folded:pr-0 ${
          active ? "lg:bg-cobalt-bright/10 lg:folded:bg-transparent" : "lg:hover:bg-ink/5 lg:folded:hover:bg-transparent"
        }`}
      >
        {/* The marker. Phone and folded: a numbered circle. Open: a dot, ringed for the current figure. */}
        <span className="relative grid size-8 shrink-0 place-items-center">
          <span
            className={`grid size-8 place-items-center rounded-full border-[1.5px] font-mono text-[11px] transition-colors lg:hidden lg:folded:grid ${
              active
                ? "border-cobalt-bright bg-cobalt-bright font-bold text-white"
                : built
                  ? "border-ink bg-paper group-hover/stop:bg-ink group-hover/stop:text-paper"
                  : "border-dashed border-ink/40 bg-paper text-ink-muted"
            }`}
          >
            {fig.number}
          </span>
          <span className="hidden lg:grid lg:folded:hidden">
            {active ? (
              <span className="grid size-5 place-items-center rounded-full border-2 border-cobalt-bright bg-paper">
                <span className="size-2 rounded-full bg-cobalt-bright" />
              </span>
            ) : (
              <span
                className={`size-2.5 rounded-full border-[1.5px] bg-paper transition-colors ${
                  built ? "border-ink group-hover/stop:bg-ink" : "border-dashed border-ink/40"
                }`}
              />
            )}
          </span>
        </span>

        {/* Open only: Fig. number, name, subtitle; the current figure adds its progress. */}
        <span className="hidden min-w-0 flex-1 pt-[3px] lg:block lg:folded:hidden">
          <span className={`block font-mono text-[10px] ${active ? "text-cobalt-bright" : "text-ink-muted"}`}>Fig. {fig.number}</span>
          <span className={`block truncate text-sm leading-snug ${active ? "font-semibold" : built ? "font-medium" : "text-ink-muted"}`}>
            {fig.title}
          </span>
          <span className="block truncate font-mono text-[10px] text-ink-muted">{built ? fig.subtitle : "coming soon"}</span>
          {active && progress}
        </span>
      </Link>
    </li>
  );
}

// The Introduction: a page of its own inside the app, explaining what VisualCon is and how to use it, with
// the sidebar still here. Open: a row above the track. Folded and on phones: an "i" stop of its own.
export const INTRO_ID = "intro";

function IntroLink({ active }: { active: boolean }) {
  return (
    <Link
      href="/intro"
      aria-label="Introduction: what VisualCon is"
      aria-current={active ? "page" : undefined}
      className={`group/intro flex shrink-0 items-center gap-3 rounded-full max-lg:order-4 outline-none focus-visible:ring-2 focus-visible:ring-cobalt-bright lg:mt-5 lg:-mr-2 lg:rounded-md lg:py-1.5 lg:pr-2 lg:folded:mr-0 lg:folded:rounded-full lg:folded:pr-0 lg:folded:bg-transparent ${
        active ? "lg:bg-cobalt-bright/10" : "lg:hover:bg-ink/5"
      }`}
    >
      <span
        className={`grid size-8 shrink-0 place-items-center rounded-full border-[1.5px] font-serif text-sm italic transition-colors ${
          active ? "border-cobalt-bright bg-cobalt-bright text-white" : "border-ink group-hover/intro:bg-ink group-hover/intro:text-paper"
        }`}
      >
        i
      </span>
      <span className="hidden min-w-0 lg:block lg:folded:hidden">
        <span className={`block text-sm leading-snug ${active ? "font-semibold" : "font-medium"}`}>Introduction</span>
        <span className={`block font-mono text-[10px] ${active ? "text-cobalt-bright" : "text-ink-muted"}`}>what VisualCon is</span>
      </span>
    </Link>
  );
}

// `activeId` is the open figure's id, or INTRO_ID on the Introduction. `progress` is the open figure's
// lesson progress; it reads the bench, so the page passes it in.
export function Sidebar({ activeId, progress }: { activeId: string; progress?: React.ReactNode }) {
  const track = trackOf(activeId);
  const figureCount = track.sections.reduce((n, s) => n + s.figures.length, 0);
  const lastId = track.sections.at(-1)!.figures.at(-1)!.id;

  return (
    <aside
      id="figure-rail"
      aria-label="Figures"
      className="relative z-40 flex flex-wrap items-center gap-x-3 border-b-[1.5px] border-ink bg-paper px-4 py-2 lg:sticky lg:top-0 lg:h-screen lg:flex-col lg:items-stretch lg:overflow-y-auto lg:border-b-0 lg:border-r-[1.5px] lg:flex-nowrap lg:px-4 lg:py-4 lg:folded:items-center lg:folded:px-0"
    >
      <Link
        href="/"
        aria-label="VisualCon home"
        className="relative flex shrink-0 items-center gap-2 rounded-sm max-lg:order-1 outline-none focus-visible:ring-2 focus-visible:ring-cobalt-bright lg:px-0.5 lg:folded:px-0"
      >
        <LogoMark />
        <span className="whitespace-nowrap text-base font-semibold tracking-tight lg:folded:hidden">
          Visual<span className="text-cobalt-bright">Con</span>
        </span>
      </Link>

      {/* Phone: a hairline that ends the first row, so the course path gets a row of its own. */}
      <span aria-hidden className="-mx-4 my-2 h-[1.5px] w-[calc(100%+2rem)] shrink-0 bg-ink/10 max-lg:order-3 lg:hidden" />

      <IntroLink active={activeId === INTRO_ID} />

      {/* The track: which course this is, and the switch that folds it. Later tracks (Libraries,
          Frameworks…) each get a panel like this one. */}
      <TrackPanel id={track.id} title={track.title} count={figureCount}>
        <nav aria-label="Figures" className="min-w-0 overflow-x-auto lg:overflow-visible lg:folded:w-8">
          <ol className="flex items-center lg:block">
            {track.sections.map((section, si) => [
              <PartHeading key={section.name} section={section} first={si === 0} />,
              ...section.figures.map((fig) => (
                <Stop
                  key={fig.id}
                  fig={fig}
                  active={fig.id === activeId}
                  first={si === 0 && fig === section.figures[0]}
                  last={fig.id === lastId}
                  progress={fig.id === activeId ? progress : undefined}
                />
              )),
            ])}
          </ol>
        </nav>
      </TrackPanel>

      <div className="ml-auto flex items-center gap-1 max-lg:order-2 lg:ml-0 lg:mt-auto lg:justify-between lg:pt-4 lg:folded:flex-col lg:folded:justify-start">
        <ThemeToggle />
        <SidebarFold />
      </div>
    </aside>
  );
}
