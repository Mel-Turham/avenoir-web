"use client";

import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/core/query/query-keys";
import { chatApi } from "@/features/chat/api/chat.api";

export function useConversationsQuery(workspaceId: string) {
  return useQuery({
    queryKey: queryKeys.chat.conversations(workspaceId),
    queryFn: ({ signal }) => chatApi.conversations(workspaceId, signal),
    staleTime: 60_000,
  });
}

export function useMessagesQuery(workspaceId: string, conversationId: string) {
  return useInfiniteQuery({
    queryKey: queryKeys.chat.messages(conversationId),
    queryFn: ({ pageParam, signal }) =>
      chatApi.messages(workspaceId, conversationId, pageParam, signal),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    staleTime: 30_000,
  });
}
