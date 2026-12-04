import { create } from "zustand";
import { persist } from "zustand/middleware";

type MailUiState = {
  foldersCollapsed: boolean;
  toggleFolders: () => void;
};

export const useMailUiStore = create<MailUiState>()(
  persist(
    (set) => ({
      foldersCollapsed: true,
      toggleFolders: () =>
        set((s) => ({ foldersCollapsed: !s.foldersCollapsed })),
    }),
    {
      name: "avenoir-mail-ui",
      version: 1,
      migrate: () => ({ foldersCollapsed: true }),
    },
  ),
);
