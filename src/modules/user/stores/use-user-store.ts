"use client";

import { create } from "zustand";
import type { User } from "../types/user";

interface UserStore {
  // Modal states
  toEdit: User | null;
  toDelete: User | null;
  isAddOpen: boolean;

  // Actions
  setToEdit: (user: User | null) => void;
  setToDelete: (user: User | null) => void;
  setIsAddOpen: (open: boolean) => void;
  reset: () => void;
}

export const useUserStore = create<UserStore>((set) => ({
  toEdit: null,
  toDelete: null,
  isAddOpen: false,

  setToEdit: (user) => set({ toEdit: user }),
  setToDelete: (user) => set({ toDelete: user }),
  setIsAddOpen: (open) => set({ isAddOpen: open }),
  reset: () => set({ toEdit: null, toDelete: null, isAddOpen: false }),
}));
