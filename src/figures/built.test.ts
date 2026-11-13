import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { allFigures } from "@/content/benchIndex";
import { BUILT_IDS } from "./built";

describe("finished figures", () => {
  it("each has its own page, so it loads only its own code", () => {
    for (const id of BUILT_IDS) expect(existsSync(join(process.cwd(), "src/app/fig", id, "page.tsx")), id).toBe(true);
  });

  it("are all in the course index", () => {
    const ids = allFigures.map((f) => f.id);
    for (const id of BUILT_IDS) expect(ids).toContain(id);
  });
});
