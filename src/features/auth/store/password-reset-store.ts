import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type PasswordResetState = {
  email: string | null;
  resetToken: string | null;
  start: (email: string) => void;
  setResetToken: (resetToken: string) => void;
  reset: () => void;
};

export const usePasswordResetStore = create<PasswordResetState>()(
  persist(
    (set) => ({
      email: null,
      resetToken: null,
      start: (email) => set({ email, resetToken: null }),
      setResetToken: (resetToken) => set({ resetToken }),
      reset: () => set({ email: null, resetToken: null }),
    }),
    {
      name: "avenoir.password-reset",
      storage: createJSONStorage(() => sessionStorage),
      partialize: ({ email, resetToken }) => ({ email, resetToken }),
    },
  ),
);
