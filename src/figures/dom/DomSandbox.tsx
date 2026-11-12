"use client";

import { CodeSandbox, type SandboxFeedback } from "@/components/workbench/CodeSandbox";
import { hasReached } from "@/store/bench";
import { useBench } from "@/store/BenchProvider";
import { useShoppingList } from "./listStore";
import { parseList } from "./source";
import { buildPage, layoutTree, QUERY, querySelectorAll, unclosedIds, type ShoppingList } from "./tree";

const IDLE_HINT = {
  code: `Add, remove or rename <li> items. Move class="done", or leave out a </li>.`,
  vibe: "Add or rename children on the list. Hand the done shirt to someone else, or forget a goodbye (</li>).",
};
const NOT_BUILT = "Run the build up to Add text nodes to see every node.";

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

function summary(list: ShoppingList): SandboxFeedback {
  const page = buildPage(list);
  const nodes = layoutTree(page).length;
  const repaired = unclosedIds(list.items).length;
  const matched = querySelectorAll(page, QUERY).length;
  const repairNote = repaired ? ` ${repaired} missing </li> closed for you.` : "";
  const itemCount = plural(list.items.length, "item");
  return {
    kind: "ok",
    message: {
      code: `${itemCount} → ${nodes} nodes, ${plural(matched, "match")} for "${QUERY}". The tree rebuilt from your markup.${repairNote}`,
      vibe: `${itemCount} on the list → ${nodes} family members, ${matched} in a done shirt.${repaired ? ` ${repaired} forgotten goodbye handled by the host.` : ""}`,
    },
  };
}

// Fig. 02's sandbox: the reader edits the <ul> and its attributes; the tree, token sheet and readout rebuild from it.
export function DomSandbox({ initialCode }: { initialCode: string }) {
  const treeShown = useBench((s) => hasReached(s, "text"));

  const run = (code: string): SandboxFeedback | null => {
    const parsed = parseList(code);
    if (!parsed.ok) return { kind: "error", message: `${parsed.error} The bench keeps the last list that worked.` };

    const { list, setList } = useShoppingList.getState();
    if (JSON.stringify(list) === JSON.stringify(parsed.list)) return null;
    setList(parsed.list);
    return summary(parsed.list);
  };

  return (
    <CodeSandbox
      initialCode={initialCode}
      run={run}
      idleHint={IDLE_HINT}
      note={treeShown ? undefined : NOT_BUILT}
      label="List markup. Edit, add or remove list items."
    />
  );
}
