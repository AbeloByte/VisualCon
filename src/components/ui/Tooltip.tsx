"use client";

import { Tooltip as RadixTooltip } from "radix-ui";

// The one tooltip on the bench. Rendered in a portal so nothing clips it, flips near edges,
// and carries no shadow: border plus paper fill is the whole separation (see SKILL.md).
type TooltipProps = { content: React.ReactNode; children: React.ReactNode; side?: "top" | "right" | "bottom" | "left" };

export function Tooltip({ content, children, side = "top" }: TooltipProps) {
  return (
    <RadixTooltip.Root>
      <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
      <RadixTooltip.Portal>
        <RadixTooltip.Content
          side={side}
          sideOffset={6}
          collisionPadding={8}
          className="z-50 max-w-60 rounded-md border-[1.5px] border-ink bg-paper px-2 py-1 font-mono text-[11px] leading-snug text-ink"
        >
          {content}
        </RadixTooltip.Content>
      </RadixTooltip.Portal>
    </RadixTooltip.Root>
  );
}

export const TooltipProvider = RadixTooltip.Provider;
