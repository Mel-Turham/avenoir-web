import { create } from "zustand";
import type { ComposeDraft } from "@/features/mail/types";

export const UNIFIED_INBOX = "all";

export type AccountDialog =
  | { mode: "add" }
  | { mode: "edit"; accountId: string }
  | null;

type MailState = {
  activeAccountId: string | null;
  compose: ComposeDraft | null;
  accountDialog: AccountDialog;
  setActiveAccount: (id: string) => void;
  openAccountDialog: (dialog: AccountDialog) => void;
  openCompose: (draft: ComposeDraft) => void;
  closeCompose: () => void;
};

export const useMailStore = create<MailState>()((set) => ({
  activeAccountId: null,
  compose: null,
  accountDialog: null,
  setActiveAccount: (activeAccountId) => set({ activeAccountId }),
  openAccountDialog: (accountDialog) => set({ accountDialog }),
  openCompose: (compose) => set({ compose }),
  closeCompose: () => set({ compose: null }),
}));
