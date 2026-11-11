// Small mono caps label used for section headings across the bench.
export function Label({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={`font-mono text-[11px] uppercase tracking-widest text-ink-muted ${className}`}>
      {children}
    </p>
  );
}
