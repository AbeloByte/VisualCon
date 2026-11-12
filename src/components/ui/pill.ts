// The bench's one button shape: an outlined pill that fills with ink when on.

export type PillState = "off" | "on" | "done" | "disabled";

const base = "rounded-full border-[1.5px] border-ink px-3 py-1 font-mono text-xs transition-colors";

const states: Record<PillState, string> = {
  off: "bg-paper hover:bg-ink hover:text-paper",
  on: "bg-ink text-paper",
  done: "bg-paper text-ink-muted hover:bg-ink hover:text-paper",
  disabled: "cursor-not-allowed bg-paper opacity-40",
};

export function pill(state: PillState = "off", extra = "") {
  return `${base} ${states[state]} ${extra}`.trim();
}
