"use client";

type BenchSwitchProps = {
  model: string; // what the reader is looking at, e.g. "box model"
  exploded: boolean;
  inspecting?: boolean; // a part is pulled out: the first click puts it back instead
  disabled?: boolean; // e.g. while the page is shown on screen
  turnable?: boolean; // the model can be dragged round (useTurntable on the frame)
  onToggle: () => void;
  onPutBack?: () => void;
};

// The bench itself as a switch: click the empty space (or press Enter/Space) to pull the model apart or
// press it back together. It sits behind the model, which lets clicks through except on its own parts,
// so clicking a part still inspects it and the labels stay their own buttons.
export function BenchSwitch({ model, exploded, inspecting = false, disabled = false, turnable = false, onToggle, onPutBack }: BenchSwitchProps) {
  const action = inspecting ? "put it back" : exploded ? "collapse" : "explode";
  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={exploded}
      aria-label={`${inspecting ? `Put the part back into the ${model}` : `${exploded ? "Collapse" : "Explode"} the ${model}`}${
        turnable ? ". Drag sideways, or hold the left or right arrow key, to turn it" : ""
      }`}
      onClick={inspecting && onPutBack ? onPutBack : onToggle}
      className="group absolute inset-0 cursor-pointer rounded-md outline-none focus-visible:ring-2 focus-visible:ring-cobalt-bright disabled:cursor-default"
    >
      <span
        className={`absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[10px] uppercase tracking-widest text-ink-muted transition-[color,opacity] group-hover:text-ink ${
          disabled ? "opacity-0" : ""
        }`}
      >
        Click the bench to {action}
        {turnable && " · drag to turn"}
      </span>
    </button>
  );
}
