// Read-only code for figures whose sandbox isn't built yet.
export function StaticCode({ initialCode }: { initialCode: string }) {
  return (
    <pre className="overflow-x-auto rounded-md border-[1.5px] border-ink bg-paper p-3 font-mono text-xs leading-relaxed">
      <code>{initialCode}</code>
    </pre>
  );
}
