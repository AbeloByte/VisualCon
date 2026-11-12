import { create } from "zustand";
import { DEFAULT_PAGE, type PageSource } from "./source";

// The page the browser figure renders. Shared by its sandbox (writes) and its layer art (reads).
type PageState = {
  page: PageSource;
  setPage: (page: PageSource) => void;
};

export const usePageSource = create<PageState>((set) => ({
  page: DEFAULT_PAGE,
  setPage: (page) => set({ page }),
}));
