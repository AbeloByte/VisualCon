"use client";

import { useState } from "react";
import type { Lensed } from "@/content/types";
import { pill } from "@/components/ui/pill";
import { useLens } from "@/store/settings";

type Message = string | Lensed;

export type SandboxFeedback = { kind: "ok"; message: Message } | { kind: "error"; message: Message };

type CodeSandboxProps = {
  initialCode: string;
  // Applies the reader's code to the bench. Returns what to tell them, or null if nothing changed.
  run: (code: string) => SandboxFeedback | null;
  idleHint: Message;
  note?: Message; // extra line under the feedback, e.g. "build further to see it"
  label: string; // accessible name for the editor
};

// Try It Yourself: a small markup editor whose every keystroke is applied to the bench.
export function CodeSandbox({ initialCode, run, idleHint, note, label }: CodeSandboxProps) {
  const lens = useLens();
  const [code, setCode] = useState(initialCode);
  const [feedback, setFeedback] = useState<SandboxFeedback | null>(null);
  const say = (m: Message) => (typeof m === "string" ? m : m[lens]);

  const onChange = (next: string) => {
    setCode(next);
    const result = run(next);
    if (result) setFeedback(result);
    // Fixing an error without changing the page still clears the error.
    else if (feedback?.kind === "error") setFeedback(null);
  };

  const isError = feedback?.kind === "error";

  return (
    <div>
      <textarea
        value={code}
        onChange={(e) => onChange(e.target.value)}
        rows={Math.max(3, code.split("\n").length)} // grows with the code, so nothing hides behind a scrollbar
        wrap="off"
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        aria-label={label}
        aria-invalid={isError}
        className={`block w-full resize-none overflow-x-auto rounded-md border-[1.5px] bg-paper p-3 font-mono text-xs leading-relaxed outline-none transition-colors ${
          isError ? "border-signal" : "border-ink focus:border-cobalt-bright"
        }`}
      />

      <div className="mt-2 flex items-start justify-between gap-3 font-mono text-[11px]">
        <p aria-live="polite">
          {feedback ? (
            <span className={isError ? "text-signal" : "text-terminal"}>
              {isError ? "✕" : "✓"} {say(feedback.message)}
            </span>
          ) : (
            <span className="text-ink-muted">{say(idleHint)}</span>
          )}
          {note && !isError && <span className="mt-1 block text-ink-muted">{say(note)}</span>}
        </p>
        <button
          type="button"
          onClick={() => onChange(initialCode)}
          disabled={code === initialCode}
          className={pill(code === initialCode ? "disabled" : "off", "shrink-0 px-2 py-0.5 text-[11px]")}
        >
          Reset
        </button>
      </div>
    </div>
  );
}
