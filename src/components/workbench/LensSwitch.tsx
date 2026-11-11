import { Label } from "./Label";

// Vibe = metaphors, Code = real terms. Visual only until Step 4 adds state.
export function LensSwitch({ active = "code" }: { active?: "vibe" | "code" }) {
  const options = ["vibe", "code"] as const;
  return (
    <div>
      <Label className="mb-2">Lens</Label>
      <div role="radiogroup" aria-label="Lens" className="inline-flex rounded-full border-[1.5px] border-ink p-0.5">
        {options.map((opt) => (
          <button
            key={opt}
            type="button"
            role="radio"
            aria-checked={opt === active}
            className={`rounded-full px-3 py-0.5 font-mono text-xs uppercase ${
              opt === active ? "bg-ink text-paper" : "text-ink"
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}
