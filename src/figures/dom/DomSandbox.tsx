"use client";

import { CodeSandbox, type SandboxFeedback } from "@/components/workbench/CodeSandbox";
import { hasReached } from "@/store/bench";
import { useBench } from "@/store/BenchProvider";
import { useListItems } from "./listStore";
import { parseList } from "./source";
import { buildPage, layoutTree, unclosedIds, type ListItem } from "./tree";

const IDLE_HINT = {
  code: "Add, remove or rename <li> items. Try leaving out a </li>.",
  vibe: "Add or rename children on the list. Try forgetting a goodbye (</li>).",
};
const NOT_BUILT = "Run the build up to Add text nodes to see every node.";

function summary(items: ListItem[]): SandboxFeedback {
  const nodes = layoutTree(buildPage(items)).length;
  const repaired = unclosedIds(items).length;
  const repairNote = repaired ? ` ${repaired} missing </li> closed for you.` : "";
  const itemCount = `${items.length} item${items.length === 1 ? "" : "s"}`;
  return {
    kind: "ok",
    message: {
      code: `${itemCount} → ${nodes} nodes. The tree rebuilt from your markup.${repairNote}`,
      vibe: `${itemCount} on the list → ${nodes} family members.${repaired ? ` ${repaired} forgotten goodbye handled by the host.` : ""}`,
    },
  };
}

// Fig. 02's sandbox: the reader edits the <ul>; the tree, token sheet and readout rebuild from it.
export function DomSandbox({ initialCode }: { initialCode: string }) {
  const treeShown = useBench((s) => hasReached(s, "text"));

  const run = (code: string): SandboxFeedback | null => {
    const parsed = parseList(code);
    if (!parsed.ok) return { kind: "error", message: `${parsed.error} The bench keeps the last list that worked.` };

    const { items, setItems } = useListItems.getState();
    if (JSON.stringify(items) === JSON.stringify(parsed.items)) return null;
    setItems(parsed.items);
    return summary(parsed.items);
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
