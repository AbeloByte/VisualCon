import { create } from "zustand";
import { DEFAULT_ITEMS, type ListItem } from "./tree";

// The shopping list as the reader last wrote it. The sandbox writes it; the stage and readout read it.
type ListState = {
  items: ListItem[];
  setItems: (items: ListItem[]) => void;
};

export const useListItems = create<ListState>((set) => ({
  items: DEFAULT_ITEMS,
  setItems: (items) => set({ items }),
}));
