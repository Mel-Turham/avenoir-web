import { create } from "zustand";

type UploadProgressState = {
  byMessage: Record<string, number>;
  set: (messageId: string, fraction: number) => void;
  clear: (messageId: string) => void;
};

export const useUploadProgressStore = create<UploadProgressState>()((set) => ({
  byMessage: {},
  set: (messageId, fraction) =>
    set((state) => ({
      byMessage: {
        ...state.byMessage,
        [messageId]: Math.min(Math.max(fraction, 0), 1),
      },
    })),
  clear: (messageId) =>
    set((state) => {
      const { [messageId]: _done, ...rest } = state.byMessage;
      return { byMessage: rest };
    }),
}));

export const useUploadProgress = (messageId: string) =>
  useUploadProgressStore((s) => s.byMessage[messageId]);
