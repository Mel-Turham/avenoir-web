import { create } from "zustand";
import type { ApiPresence } from "@/shared/types/realtime";

export type Presence = { online: boolean; lastSeenAt: string | null };

type PresenceState = {
  byUser: Record<string, Presence>;
  setMany: (list: ApiPresence[]) => void;
  setOne: (presence: ApiPresence) => void;
  clear: () => void;
};

const OFFLINE: Presence = { online: false, lastSeenAt: null };

export const usePresenceStore = create<PresenceState>()((set) => ({
  byUser: {},
  setMany: (list) =>
    set((state) => {
      const byUser = { ...state.byUser };
      for (const { userId, online, lastSeenAt } of list) {
        byUser[userId] = { online, lastSeenAt };
      }
      return { byUser };
    }),
  setOne: ({ userId, online, lastSeenAt }) =>
    set((state) => ({
      byUser: { ...state.byUser, [userId]: { online, lastSeenAt } },
    })),
  clear: () => set({ byUser: {} }),
}));

export const usePresence = (userId: string | undefined) =>
  usePresenceStore((s) => (userId ? (s.byUser[userId] ?? OFFLINE) : OFFLINE));

export const useOnlineCount = (userIds: string[]) =>
  usePresenceStore((s) => userIds.filter((id) => s.byUser[id]?.online).length);
