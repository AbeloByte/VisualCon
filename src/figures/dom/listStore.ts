import { create } from "zustand";
import { DEFAULT_LIST, type ShoppingList } from "./tree";

// The shopping list as the reader last wrote it. The sandbox writes it; the stage and readout read it.
type ListState = {
  list: ShoppingList;
  setList: (list: ShoppingList) => void;
};

export const useShoppingList = create<ListState>((set) => ({
  list: DEFAULT_LIST,
  setList: (list) => set({ list }),
}));
