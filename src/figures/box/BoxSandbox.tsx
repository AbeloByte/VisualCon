// Fig. 03's Try It Yourself, read-only for now: the CSS that the build steps apply.
// Editing it live (and watching the rings resize) comes with the sandbox step.
export function BoxSandbox({ initialCode }: { initialCode: string }) {
  return (
    <div>
      <pre className="overflow-x-auto rounded-md border-[1.5px] border-ink p-3 font-mono text-xs leading-relaxed">
        <code>{initialCode}</code>
      </pre>
      <p className="mt-2 font-mono text-[11px] text-ink-muted">Read-only for now. Live editing is next.</p>
    </div>
  );
}
