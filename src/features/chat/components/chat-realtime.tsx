"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { queryKeys } from "@/core/query/query-keys";
import { useSocket, useSocketEvent } from "@/core/realtime/realtime-provider";
import {
  fromApiConversation,
  fromApiMessage,
} from "@/features/chat/api/chat.api";
import { useChatActions } from "@/features/chat/hooks/use-chat-actions";
import { useConversationsQuery } from "@/features/chat/hooks/use-chat-queries";
import { isConversationOpen } from "@/features/chat/lib/open-conversation";
import { useCurrentUserId } from "@/features/users/hooks/use-me";
import { useAppActions, useAppStore, useAppStoreApi } from "@/store/app-store";

export function ChatSync() {
  const workspaceId = useAppStore((s) => s.activeWorkspaceId);
  const { data } = useConversationsQuery(workspaceId);
  const { chat } = useAppActions();

  useEffect(() => {
    if (!data) return;
    chat({
      type: "chat/syncConversations",
      workspaceId,
      conversations: data.conversations,
      lastMessages: data.lastMessages,
    });
  }, [workspaceId, data, chat]);

  return null;
}

export function ChatRealtime() {
  const store = useAppStoreApi();
  const socket = useSocket();
  const queryClient = useQueryClient();
  const { chat } = useAppActions();
  const { markConversationRead } = useChatActions();
  const meId = useCurrentUserId();

  const conversationOf = (conversationId: string) => {
    for (const data of Object.values(store.getState().workspaceData)) {
      const found = data.conversations.find((c) => c.id === conversationId);
      if (found) return found;
    }
    return null;
  };

  const refreshConversations = () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.chat.all });

  useEffect(() => {
    const onReconnect = () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.chat.all });
    };
    socket.io.on("reconnect", onReconnect);
    return () => {
      socket.io.off("reconnect", onReconnect);
    };
  }, [socket, queryClient]);

  useSocketEvent("message:new", ({ message: payload, clientId }) => {
    const message = fromApiMessage(payload);
    const conversation = conversationOf(message.conversationId);
    if (!conversation) {
      refreshConversations();
      return;
    }
    chat({ type: "chat/upsertMessage", message, replaceId: clientId });
    if (message.authorId === meId) return;
    if (isConversationOpen(message.conversationId)) {
      chat({
        type: "chat/patchConversation",
        conversationId: message.conversationId,
        patch: { unreadCount: 1 },
      });
      markConversationRead(message.conversationId);
      return;
    }
    chat({
      type: "chat/patchConversation",
      conversationId: message.conversationId,
      patch: { unreadCount: (conversation.unreadCount ?? 0) + 1 },
    });
  });

  useSocketEvent("message:deleted", ({ conversationId, messageId }) =>
    chat({ type: "chat/removeMessage", conversationId, messageId }),
  );

  useSocketEvent("conversation:new", (payload) => {
    chat({
      type: "chat/upsertConversation",
      workspaceId: payload.workspaceId,
      conversation: fromApiConversation(payload),
    });
    if (payload.lastMessage) {
      chat({
        type: "chat/upsertMessage",
        message: fromApiMessage(payload.lastMessage),
      });
    }
  });

  useSocketEvent("conversation:updated", ({ conversationId, ...fields }) =>
    chat({
      type: "chat/patchConversation",
      conversationId,
      patch: {
        name: fields.name ?? undefined,
        description: fields.description ?? undefined,
        color: fields.color ?? undefined,
        image: fields.image ?? undefined,
      },
    }),
  );

  useSocketEvent("conversation:members", ({ conversationId, memberIds }) =>
    chat({
      type: "chat/patchConversation",
      conversationId,
      patch: { memberIds },
    }),
  );

  useSocketEvent("conversation:pinned", ({ conversationId, pinned }) =>
    chat({ type: "chat/patchConversation", conversationId, patch: { pinned } }),
  );

  useSocketEvent("conversation:read", ({ conversationId, userId, readAt }) => {
    chat({ type: "chat/markRead", conversationId, userId, readAt });
    if (userId === meId) {
      chat({
        type: "chat/patchConversation",
        conversationId,
        patch: { unreadCount: 0 },
      });
    }
  });

  useSocketEvent("conversation:removed", ({ conversationId }) =>
    chat({ type: "chat/removeConversation", conversationId }),
  );

  useSocketEvent(
    "conversation:member-removed",
    ({ conversationId, userId }) => {
      if (userId === meId) {
        chat({ type: "chat/removeConversation", conversationId });
        return;
      }
      const conversation = conversationOf(conversationId);
      if (!conversation) return;
      chat({
        type: "chat/patchConversation",
        conversationId,
        patch: {
          memberIds: conversation.memberIds.filter((id) => id !== userId),
        },
      });
    },
  );

  useSocketEvent("typing", ({ conversationId, userId, typing }) => {
    if (userId === meId) return;
    chat({ type: "chat/typing", conversationId, userId, typing });
  });

  useSocketEvent("recording", ({ conversationId, userId, recording }) => {
    if (userId === meId) return;
    chat({ type: "chat/recording", conversationId, userId, recording });
  });

  return null;
}
