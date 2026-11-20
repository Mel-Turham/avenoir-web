"use client";

import { useEffect } from "react";
import { useMessagesQuery } from "@/features/chat/hooks/use-chat-queries";
import { useAppActions } from "@/store/app-store";

export function useConversationHistory(
  workspaceId: string,
  conversationId: string,
) {
  const query = useMessagesQuery(workspaceId, conversationId);
  const { chat } = useAppActions();
  const pages = query.data?.pages;

  useEffect(() => {
    if (!pages) return;
    chat({
      type: "chat/syncMessages",
      conversationId,
      messages: pages.flatMap((page) => page.messages),
    });
  }, [pages, conversationId, chat]);

  return {
    loading: query.isPending,
    hasOlder: Boolean(query.hasNextPage),
    loadingOlder: query.isFetchingNextPage,
    loadOlder: () => query.fetchNextPage(),
  };
}
