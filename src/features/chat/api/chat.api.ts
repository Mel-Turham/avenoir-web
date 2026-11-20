import { apiRequest } from "@/core/api/client";
import { endpoints } from "@/core/api/endpoints";
import type {
  CreateConversationInput,
  SendMessageInput,
  UpdateConversationInput,
} from "@/core/api/endpoints/chat.endpoints";
import type { Conversation, Message } from "@/features/chat/types";
import type { ApiConversation, ApiMessage } from "@/shared/types/chat";

export const MESSAGES_PAGE_SIZE = 50;

export const fromApiMessage = (message: ApiMessage): Message => ({
  id: message.id,
  conversationId: message.conversationId,
  authorId: message.authorId ?? "",
  body: message.body,
  sentAt: message.sentAt,
  attachments: message.attachments,
  readBy: message.readBy,
});

export const fromApiConversation = (
  conversation: ApiConversation,
): Conversation => ({
  id: conversation.id,
  kind: conversation.kind,
  name: conversation.name,
  description: conversation.description,
  color: conversation.color,
  image: conversation.image,
  memberIds: conversation.memberIds,
  pinned: conversation.pinned,
  createdById: conversation.createdById,
  createdAt: conversation.createdAt,
  typingIds: [],
  recordingIds: [],
  unreadCount: conversation.unreadCount,
  lastMessageAt: conversation.lastMessageAt,
});

export type UploadMeta = { duration?: number; waveform?: number[] };

export const chatApi = {
  conversations: async (workspaceId: string, signal?: AbortSignal) => {
    const { conversations } = await apiRequest(endpoints.chat.conversations, {
      params: { workspaceId },
      signal,
    });
    return {
      conversations: conversations.map(fromApiConversation),
      lastMessages: conversations.flatMap((c) =>
        c.lastMessage ? [fromApiMessage(c.lastMessage)] : [],
      ),
    };
  },
  createConversation: async (
    workspaceId: string,
    body: CreateConversationInput,
  ) => {
    const { conversation } = await apiRequest(
      endpoints.chat.createConversation,
      { params: { workspaceId }, body },
    );
    return fromApiConversation(conversation);
  },
  updateConversation: async (
    workspaceId: string,
    conversationId: string,
    body: UpdateConversationInput,
  ) => {
    const { conversation } = await apiRequest(
      endpoints.chat.updateConversation,
      { params: { workspaceId, conversationId }, body },
    );
    return fromApiConversation(conversation);
  },
  updateImage: async (
    workspaceId: string,
    conversationId: string,
    file: File,
  ) => {
    const body = new FormData();
    body.append("image", file);
    const { conversation } = await apiRequest(endpoints.chat.updateImage, {
      params: { workspaceId, conversationId },
      body,
    });
    return fromApiConversation(conversation);
  },
  removeImage: async (workspaceId: string, conversationId: string) => {
    const { conversation } = await apiRequest(endpoints.chat.removeImage, {
      params: { workspaceId, conversationId },
    });
    return fromApiConversation(conversation);
  },
  addMembers: async (
    workspaceId: string,
    conversationId: string,
    memberIds: string[],
  ) => {
    const { conversation } = await apiRequest(endpoints.chat.addMembers, {
      params: { workspaceId, conversationId },
      body: { memberIds },
    });
    return fromApiConversation(conversation);
  },
  removeMember: (
    workspaceId: string,
    conversationId: string,
    memberId: string,
  ) =>
    apiRequest(endpoints.chat.removeMember, {
      params: { workspaceId, conversationId, memberId },
    }),
  pin: async (workspaceId: string, conversationId: string, pinned: boolean) => {
    const result = await apiRequest(endpoints.chat.pin, {
      params: { workspaceId, conversationId },
      body: { pinned },
    });
    return result.pinned;
  },
  markRead: (workspaceId: string, conversationId: string) =>
    apiRequest(endpoints.chat.read, {
      params: { workspaceId, conversationId },
    }),
  messages: async (
    workspaceId: string,
    conversationId: string,
    before: string | undefined,
    signal?: AbortSignal,
  ) => {
    const { messages, nextCursor } = await apiRequest(endpoints.chat.messages, {
      params: { workspaceId, conversationId },
      query: { before, limit: MESSAGES_PAGE_SIZE },
      signal,
    });
    return { messages: messages.map(fromApiMessage), nextCursor };
  },
  sendMessage: async (
    workspaceId: string,
    conversationId: string,
    body: SendMessageInput,
  ) => {
    const { message } = await apiRequest(endpoints.chat.sendMessage, {
      params: { workspaceId, conversationId },
      body,
    });
    return fromApiMessage(message);
  },
  deleteMessage: (
    workspaceId: string,
    conversationId: string,
    messageId: string,
  ) =>
    apiRequest(endpoints.chat.deleteMessage, {
      params: { workspaceId, conversationId, messageId },
    }),
  upload: async (
    workspaceId: string,
    conversationId: string,
    files: File[],
    meta: UploadMeta = {},
    onProgress?: (fraction: number) => void,
  ) => {
    const body = new FormData();
    if (meta.duration !== undefined) {
      body.append("duration", String(meta.duration));
    }
    if (meta.waveform) body.append("waveform", JSON.stringify(meta.waveform));
    for (const file of files) body.append("files", file);
    const { attachments } = await apiRequest(endpoints.chat.upload, {
      params: { workspaceId, conversationId },
      body,
      onUploadProgress: onProgress,
    });
    return attachments;
  },
};
