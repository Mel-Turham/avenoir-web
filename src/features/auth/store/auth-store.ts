import { create } from "zustand";
import { markSession, unmarkSession } from "@/core/config/session-cookie";
import type { Session, SessionStatus } from "@/features/auth/types";
import type { User } from "@/shared/types/user";

type AuthState = {
  status: SessionStatus;
  user: User | null;
  accessToken: string | null;
  setSession: (session: Session) => Promise<void>;
  setUser: (user: User) => void;
  clearSession: () => Promise<void>;
};

export const useAuthStore = create<AuthState>()((set) => ({
  status: "pending",
  user: null,
  accessToken: null,
  setSession: async ({ user, accessToken }) => {
    await markSession();
    set({ status: "authenticated", user, accessToken });
  },
  setUser: (user) => set({ user }),
  clearSession: async () => {
    await unmarkSession();
    set({ status: "guest", user: null, accessToken: null });
  },
}));
