import { MARK_SLABS, MARK_VIEWBOX } from "./mark";

// The mark drawn in the theme's own ink, so it follows light and dark mode.
export function LogoMark({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <svg viewBox={MARK_VIEWBOX} width={size} height={size} className={className} aria-hidden="true">
      <polygon points={MARK_SLABS.bottom} fill="none" stroke="var(--ink)" strokeWidth={1.5} strokeDasharray="2.2 1.6" strokeLinejoin="round" />
      <polygon points={MARK_SLABS.middle} fill="var(--paper)" stroke="var(--ink)" strokeWidth={1.5} strokeLinejoin="round" />
      <polygon points={MARK_SLABS.top} fill="var(--cobalt-bright)" stroke="var(--ink)" strokeWidth={1.5} strokeLinejoin="round" />
    </svg>
  );
}

// Mark + wordmark, as it sits at the top of the bench index.
export function Logo({ wordmarkClassName = "" }: { wordmarkClassName?: string }) {
  return (
    <span className="flex items-center gap-2">
      <LogoMark className="shrink-0" />
      <span className={`text-base font-semibold tracking-tight ${wordmarkClassName}`}>
        Visual<span className="text-cobalt-bright">Con</span>
      </span>
    </span>
  );
}
