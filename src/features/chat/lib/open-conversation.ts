let openConversationId: string | null = null;

export const setOpenConversation = (id: string | null) => {
  openConversationId = id;
};

export const isConversationOpen = (id: string) =>
  openConversationId === id &&
  typeof document !== "undefined" &&
  document.visibilityState === "visible";
