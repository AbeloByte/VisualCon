"use client";

import { ToggleGroup } from "radix-ui";
import { Tooltip } from "./Tooltip";

export type SegmentedOption<T extends string> = { value: T; label: string; hint?: string };

type SegmentedProps<T extends string> = {
  label: string; // accessible name for the group
  options: SegmentedOption<T>[];
  value: T | null; // null while unknown (e.g. theme before hydration): nothing shows as selected
  onChange: (value: T) => void;
  size?: "sm" | "md";
};

const sizes = { sm: "px-2.5 py-0.5 text-[10px]", md: "px-3 py-0.5 text-xs" };

// The bench's segmented pill switch. Radix gives it radio semantics and arrow-key movement.
export function Segmented<T extends string>({ label, options, value, onChange, size = "md" }: SegmentedProps<T>) {
  return (
    <ToggleGroup.Root
      type="single"
      aria-label={label}
      value={value ?? ""}
      // Radix lets a single group be emptied by clicking the selected item; a switch always has a value.
      onValueChange={(next) => next && onChange(next as T)}
      className="inline-flex rounded-full border-[1.5px] border-ink p-0.5"
    >
      {options.map((opt) => {
        const item = (
          <ToggleGroup.Item
            key={opt.value}
            value={opt.value}
            className={`rounded-full font-mono uppercase transition-colors outline-offset-2 focus-visible:outline-2 focus-visible:outline-cobalt-bright data-[state=on]:bg-ink data-[state=on]:text-paper data-[state=off]:hover:bg-ink/10 ${sizes[size]}`}
          >
            {opt.label}
          </ToggleGroup.Item>
        );
        return opt.hint ? (
          <Tooltip key={opt.value} content={opt.hint}>
            {item}
          </Tooltip>
        ) : (
          item
        );
      })}
    </ToggleGroup.Root>
  );
}
