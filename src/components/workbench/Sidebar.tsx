import Link from "next/link";
import { benchIndex } from "@/content/benchIndex";
import { isBuilt } from "@/figures/registry";
import { Label } from "./Label";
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

export function Sidebar({ activeId }: { activeId: string }) {
  return (
    <aside className="border-b-2 border-ink p-4 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto lg:border-b-0 lg:border-r-2">
      <div className="flex items-center justify-between gap-2">
        <p className="text-base font-semibold">VisualCon</p>
        <ThemeSwitch />
      </div>
      <p className="mt-1 text-xs text-ink-muted">
        Hand-inked blueprints of the browser you can take apart, power up and break.
      </p>

      {/* Phone: index folds behind a toggle. Desktop: always open. */}
      <details className="mt-4 lg:hidden">
        <summary className="cursor-pointer font-mono text-xs uppercase tracking-widest">Bench index</summary>
        <div className="mt-4">
          <FigureList activeId={activeId} />
        </div>
      </details>
      <div className="mt-6 hidden lg:block">
        <FigureList activeId={activeId} />
      </div>
    </aside>
  );
}
