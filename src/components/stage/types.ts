import type { Lensed } from "@/content/types";

// One inspectable part of a stage model: its artwork plus the copy shown when it's pulled forward.
export type StageLayer = {
  id: string;
  Art: () => React.ReactNode;
  label: Lensed;
  title: Lensed;
  about: Lensed;
  fact: string;
};
