"use client";

import { CodeSandbox, type SandboxFeedback } from "@/components/workbench/CodeSandbox";
import { visit } from "./trip";

const IDLE_HINT = "Type any address. Try a typo, or a page that doesn't exist.";

// Fig. 00's sandbox: type an address and see where its trip ends. DNS first, then the server.
export function TripSandbox({ initialCode }: { initialCode: string }) {
  const run = (code: string): SandboxFeedback | null => {
    const v = visit(code);
    if (v.ok) return { kind: "ok", message: `DNS: ${v.host} is ${v.ip}. Server: 200 OK, here's ${v.path}. The page arrives.` };
    switch (v.stop) {
      case "address":
        return { kind: "error", message: v.reason };
      case "dns":
        return { kind: "error", message: `DNS has no number for ${v.host}, so the trip stops before it starts: "This site can't be reached".` };
      case "server":
        return { kind: "error", message: `DNS: ${v.host} is ${v.ip}. The server answers 404 Not Found: the trip worked, but there's no page at ${v.path}.` };
    }
  };

  return <CodeSandbox initialCode={initialCode} run={run} idleHint={IDLE_HINT} label="Address. Type a web address to fetch." />;
}
