import Link from "next/link";
import { benchIndex } from "@/content/benchIndex";
import { isBuilt } from "@/figures/registry";
import { Logo } from "@/components/brand/Logo";
import { Label } from "./Label";
import { Tooltip } from "@/components/ui/Tooltip";
import { SidebarFold } from "./SidebarFold";
import { ThemeSwitch } from "./ThemeSwitch";

function FigureList({ activeId }: { activeId: string }) {
  return (
    <nav className="flex flex-col gap-5">
      {benchIndex.map((section) => (
        <div key={section.label}>
          <Label className="mb-2">{section.label}</Label>
          <ul className="flex flex-col gap-1">
            {section.figures.map((fig) => {
              const active = fig.id === activeId;
              const built = isBuilt(fig.id);
              return (
                <li key={fig.id}>
                  <Link
                    href={`/fig/${fig.id}`}
                    aria-current={active ? "page" : undefined}
                    className={`block rounded-md px-2 py-1.5 transition-colors ${
                      active ? "bg-ink text-paper" : "hover:bg-ink/5"
                    }`}
                  >
                    <span className={`block font-mono text-[11px] ${active ? "opacity-70" : "text-ink-muted"}`}>
                      Fig. {fig.number}
                      {!built && <span className="ml-1.5">· soon</span>}
                    </span>
                    <span className="block text-sm font-medium">{fig.title}</span>
                    <span className={`block font-mono text-[10px] ${active ? "opacity-70" : "text-ink-muted"}`}>
                      {fig.subtitle}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

// Folded rail (desktop): each figure as its number, with the full name in a tooltip.
function FigureRail({ activeId }: { activeId: string }) {
  return (
    <nav aria-label="Bench index" className="flex flex-col items-center gap-1.5">
      {benchIndex.flatMap((section) => section.figures).map((fig) => {
        const active = fig.id === activeId;
        const name = `Fig. ${fig.number} · ${fig.title}${isBuilt(fig.id) ? "" : " (soon)"}`;
        return (
          <Tooltip key={fig.id} content={name} side="right">
            <Link
              href={`/fig/${fig.id}`}
              aria-label={name}
              aria-current={active ? "page" : undefined}
              className={`grid size-10 place-items-center rounded-md border-[1.5px] font-mono text-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-cobalt-bright ${
                active ? "border-ink bg-ink text-paper" : "border-transparent hover:border-ink"
              } ${isBuilt(fig.id) ? "" : "text-ink-muted"}`}
            >
              {fig.number}
            </Link>
          </Tooltip>
        );
      })}
    </nav>
  );
}

export function Sidebar({ activeId }: { activeId: string }) {
  return (
    <aside
      id="bench-index"
      className="flex flex-col border-b-2 border-ink p-4 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto lg:border-b-0 lg:border-r-2 lg:folded:items-center lg:folded:px-2"
    >
      <div className="flex items-center justify-between gap-2">
        <Link href="/" aria-label="VisualCon home" className="rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-cobalt-bright">
          <Logo wordmarkClassName="lg:folded:hidden" />
        </Link>
        <div className="lg:folded:hidden">
          <ThemeSwitch />
        </div>
      </div>
      <p className="mt-1 text-xs text-ink-muted lg:folded:hidden">
        Hand-inked blueprints of the browser you can take apart, power up and break.
      </p>

      {/* Phone: index folds behind a toggle. Desktop: open, or folded into a rail of figure numbers. */}
      <details className="mt-4 lg:hidden">
        <summary className="cursor-pointer font-mono text-xs uppercase tracking-widest">Bench index</summary>
        <div className="mt-4">
          <FigureList activeId={activeId} />
        </div>
      </details>
      <div className="mt-6 hidden lg:block lg:folded:hidden">
        <FigureList activeId={activeId} />
      </div>
      <div className="mt-6 hidden lg:folded:block">
        <FigureRail activeId={activeId} />
      </div>

      <div className="mt-auto hidden pt-6 lg:block">
        <SidebarFold />
      </div>
    </aside>
  );
}
