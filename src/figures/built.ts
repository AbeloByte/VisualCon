// Which figures have a working bench, by id. Kept apart from the registry on purpose: pages that only need
// to know "is it ready?" (the home page, the sidebar) import this, and don't pull in every figure's code.
// registry.test.ts checks the two stay in step.
export const BUILT_IDS = ["trip", "browser", "dom", "box-model", "event-loop"] as const;

const built = new Set<string>(BUILT_IDS);
export const isBuilt = (id: string) => built.has(id);
