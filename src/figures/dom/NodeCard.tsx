"use client";

import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import type { Lens } from "@/content/types";
import type { NodeInfo } from "./describe";
import { QUERY } from "./tree";

type NodeCardProps = { info: NodeInfo; repaired: boolean; matched: boolean; lens: Lens; onClose: () => void };

// One node of the tree, pulled out and described: who it's related to and how JavaScript reaches it.
export function NodeCard({ info, repaired, matched, lens, onClose }: NodeCardProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => closeRef.current?.focus({ preventScroll: true }), [info.id]);

  const rows: [string, React.ReactNode][] = [
    [lens === "vibe" ? "Parent" : "parentNode", info.parent ?? "none, it's the root"],
    [lens === "vibe" ? "Children" : "childNodes", info.children.length ? info.children.join(" ") : "none"],
    [lens === "vibe" ? "Generation" : "Depth", lens === "vibe" ? info.depth + 1 : info.depth],
  ];
  if (info.kind === "element") {
    rows.push([lens === "vibe" ? "Name tags" : "attributes", info.attributes.length ? info.attributes.join(" ") : "none"]);
  }

  return (
    <motion.section
      role="dialog"
      aria-label={`${info.name} node`}
      className="w-full rounded-md border-[1.5px] border-ink bg-paper p-4 xl:w-[290px] xl:shrink-0"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ type: "spring", bounce: 0, duration: 0.35 }}
    >
      <header className="flex items-start justify-between gap-2">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
            {info.kind === "element" ? "Element node" : "Text node"}
          </p>
          <p className="font-mono text-lg font-bold text-cobalt-bright">{info.name}</p>
        </div>
        <button
          ref={closeRef}
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="grid size-7 place-items-center rounded-full border-[1.5px] border-ink font-mono text-xs hover:bg-ink hover:text-paper"
        >
          ✕
        </button>
      </header>

      <p className="mt-2 text-sm leading-relaxed">{info.role[lens]}</p>

      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 font-mono text-[11px]">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-ink-muted">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-ink-muted">Reach it from JavaScript</p>
      <pre className="mt-1 overflow-x-auto rounded-md border-[1.5px] border-ink p-2 font-mono text-[11px]">
        <code>{info.path}</code>
      </pre>

      {matched && (
        <p className="mt-3 rounded-md border-[1.5px] border-terminal p-2 font-mono text-[11px] text-terminal">
          {lens === "vibe" ? "Stepped forward: it's wearing the done shirt." : `Matched by querySelectorAll("${QUERY}").`}
        </p>
      )}

      {repaired && (
        <p className="mt-3 rounded-md border-[1.5px] border-signal p-2 font-mono text-[11px] text-signal">
          {lens === "vibe"
            ? "Forgot to say goodbye. The host closed it when the next guest arrived."
            : "Its </li> was missing. The parser added one when the next tag arrived."}
        </p>
      )}
    </motion.section>
  );
}
