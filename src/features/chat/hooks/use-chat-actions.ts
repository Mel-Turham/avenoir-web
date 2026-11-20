"use client";

import { useQueryClient } from "@tanstack/react-query";
import { sileo } from "sileo";
import { ApiError } from "@/core/api/api-error";
import type {
  LinkInput,
  SendMessageInput,
  UpdateConversationInput,
} from "@/core/api/endpoints/chat.endpoints";
import { queryKeys } from "@/core/query/query-keys";
import { useSocket } from "@/core/realtime/realtime-provider";
import { emitWithAck } from "@/core/realtime/socket";
import { chatApi, fromApiMessage } from "@/features/chat/api/chat.api";
import { useUploadProgressStore } from "@/features/chat/lib/upload-progress";
import type {
  Attachment,
  Conversation,
  ConversationDraft,
  Message,
} from "@/features/chat/types";
import { useCurrentUserId } from "@/features/users/hooks/use-me";
import type { ApiMessage } from "@/shared/types/chat";
import { useAppActions, useAppStoreApi } from "@/store/app-store";

type AttachmentDraft = Omit<Attachment, "id">;

const fileOf = async (attachment: AttachmentDraft) => {
  if (!attachment.url) throw new ApiError(422, "Fichier introuvable.");
  const blob = await fetch(attachment.url).then((r) => r.blob());
  return new File([blob], attachment.name, {
    type: attachment.mimeType || blob.type,
  });
};

const tempId = () => `tmp-${crypto.randomUUID()}`;

const clip = (value: string | undefined, max: number) => {
  const text = value?.trim();
  return text ? text.slice(0, max) : undefined;
};

const toLinkInput = (link: AttachmentDraft): LinkInput | undefined => {
  if (!link.url) return undefined;
  const preview = link.preview;
  const siteName = clip(preview?.siteName, 120);
  const title = clip(preview?.title, 300);
  const image =
    preview?.image?.startsWith("https://") && preview.image.length <= 2048
      ? preview.image
      : undefined;
  return {
    url: link.url,
    name: clip(link.name, 255),
    preview:
      siteName && title
        ? {
            siteName,
            title,
            description: clip(preview?.description, 1000),
            image,
          }
        : undefined,
  };
};

export function useChatActions() {
  const store = useAppStoreApi();
  const { chat } = useAppActions();
  const socket = useSocket();
  const queryClient = useQueryClient();
  const meId = useCurrentUserId();

  const activeId = () => store.getState().activeWorkspaceId;
  const findConversation = (conversationId: string) => {
    const { workspaceData } = store.getState();
    for (const [workspaceId, data] of Object.entries(workspaceData)) {
      const conversation = data.conversations.find(
        (c) => c.id === conversationId,
      );
      if (conversation) return { workspaceId, conversation };
    }
    return null;
  };
  const findMessage = (messageId: string) => {
    const { workspaceData } = store.getState();
    for (const data of Object.values(workspaceData)) {
      const message = data.messages.find((m) => m.id === messageId);
      if (message) return message;
    }
    return null;
  };

  const fail = (title: string) => (error: unknown) =>
    sileo.error({ title, description: ApiError.from(error).message });

  const refetchMessages = (conversationId: string) =>
    queryClient.invalidateQueries({
      queryKey: queryKeys.chat.messages(conversationId),
    });

  const deliver = async (
    workspaceId: string,
    conversationId: string,
    input: SendMessageInput,
  ) => {
    if (socket.connected) {
      const sent = await emitWithAck<ApiMessage>(socket, "message:send", {
        conversationId,
        ...input,
      });
      return fromApiMessage(sent);
    }
    return chatApi.sendMessage(workspaceId, conversationId, input);
  };

  const sendMessage = (
    conversationId: string,
    body: string,
    attachments: AttachmentDraft[] = [],
  ) => {
    const workspaceId =
      findConversation(conversationId)?.workspaceId ?? activeId();
    const clientId = tempId();
    const optimistic: Message = {
      id: clientId,
      conversationId,
      authorId: meId,
      body,
      sentAt: new Date().toISOString(),
      attachments: attachments.map((a, index) => ({
        ...a,
        id: `${clientId}-${index}`,
      })),
      readBy: [meId],
    };
    chat({ type: "chat/upsertMessage", message: optimistic });

    const files = attachments.filter((a) => a.kind !== "link");
    const link = attachments.find((a) => a.kind === "link");
    const audio = files.find((a) => a.kind === "audio");

    const progress = useUploadProgressStore.getState();
    if (files.length) progress.set(clientId, 0);

    (async () => {
      const uploaded = files.length
        ? await chatApi.upload(
            workspaceId,
            conversationId,
            await Promise.all(files.map(fileOf)),
            audio ? { duration: audio.duration, waveform: audio.waveform } : {},
            (fraction) => progress.set(clientId, fraction),
          )
        : [];
      return deliver(workspaceId, conversationId, {
        body,
        attachmentIds: uploaded.map((a) => a.id),
        link: link ? toLinkInput(link) : undefined,
        clientId,
      });
    })()
      .then((message) => {
        chat({ type: "chat/upsertMessage", message, replaceId: clientId });
        for (const attachment of files) {
          if (attachment.url?.startsWith("blob:")) {
            URL.revokeObjectURL(attachment.url);
          }
        }
      })
      .catch((error) => {
        chat({
          type: "chat/removeMessage",
          conversationId,
          messageId: clientId,
        });
        fail("Message non envoyé")(error);
      })
      .finally(() => progress.clear(clientId));
  };

  const deleteMessage = (messageId: string) => {
    const message = findMessage(messageId);
    const found = message && findConversation(message.conversationId);
    if (!message || !found) return;
    chat({
      type: "chat/removeMessage",
      conversationId: message.conversationId,
      messageId,
    });
    const request = socket.connected
      ? emitWithAck(socket, "message:delete", {
          conversationId: message.conversationId,
          messageId,
        })
      : chatApi.deleteMessage(
          found.workspaceId,
          message.conversationId,
          messageId,
        );
    request.catch((error) => {
      fail("Message non supprimé")(error);
      refetchMessages(message.conversationId);
    });
  };

  const markConversationRead = (conversationId: string) => {
    const found = findConversation(conversationId);
    if (!found?.conversation.unreadCount) return;
    chat({
      type: "chat/patchConversation",
      conversationId,
      patch: { unreadCount: 0 },
    });
    chat({
      type: "chat/markRead",
      conversationId,
      userId: meId,
      readAt: new Date().toISOString(),
    });
    const request = socket.connected
      ? emitWithAck(socket, "conversation:read", { conversationId })
      : chatApi.markRead(found.workspaceId, conversationId);
    request.catch(() => undefined);
  };

  const togglePinConversation = (conversationId: string) => {
    const found = findConversation(conversationId);
    if (!found) return;
    const pinned = !found.conversation.pinned;
    chat({ type: "chat/patchConversation", conversationId, patch: { pinned } });
    chatApi.pin(found.workspaceId, conversationId, pinned).catch((error) => {
      chat({
        type: "chat/patchConversation",
        conversationId,
        patch: { pinned: !pinned },
      });
      fail("Épinglage non enregistré")(error);
    });
  };

  const createConversation = async (
    draft: ConversationDraft,
  ): Promise<Conversation> => {
    const workspaceId = activeId();
    const conversation = await chatApi.createConversation(workspaceId, {
      kind: draft.kind,
      memberIds: draft.memberIds.filter((id) => id !== meId),
      ...(draft.kind === "group"
        ? { name: draft.name ?? null, description: draft.description ?? null }
        : {}),
    });
    chat({ type: "chat/upsertConversation", workspaceId, conversation });
    return conversation;
  };

  const requireConversation = (conversationId: string) => {
    const found = findConversation(conversationId);
    if (!found) throw new ApiError(404, "Conversation introuvable.");
    return found;
  };

  const commitConversation = (
    workspaceId: string,
    conversation: Conversation,
  ) => {
    const current = findConversation(conversation.id)?.conversation;
    chat({
      type: "chat/upsertConversation",
      workspaceId,
      conversation: current
        ? {
            ...conversation,
            typingIds: current.typingIds,
            recordingIds: current.recordingIds,
          }
        : conversation,
    });
    return conversation;
  };

  const updateGroup = async (
    conversationId: string,
    input: UpdateConversationInput,
  ) => {
    const { workspaceId } = requireConversation(conversationId);
    return commitConversation(
      workspaceId,
      await chatApi.updateConversation(workspaceId, conversationId, input),
    );
  };

  const updateGroupImage = async (conversationId: string, file: File) => {
    const { workspaceId } = requireConversation(conversationId);
    return commitConversation(
      workspaceId,
      await chatApi.updateImage(workspaceId, conversationId, file),
    );
  };

  const removeGroupImage = async (conversationId: string) => {
    const { workspaceId } = requireConversation(conversationId);
    return commitConversation(
      workspaceId,
      await chatApi.removeImage(workspaceId, conversationId),
    );
  };

  const addGroupMembers = async (
    conversationId: string,
    memberIds: string[],
  ) => {
    const { workspaceId } = requireConversation(conversationId);
    return commitConversation(
      workspaceId,
      await chatApi.addMembers(workspaceId, conversationId, memberIds),
    );
  };

  const removeGroupMember = async (
    conversationId: string,
    memberId: string,
  ) => {
    const { workspaceId, conversation } = requireConversation(conversationId);
    await chatApi.removeMember(workspaceId, conversationId, memberId);
    if (memberId === meId) {
      chat({ type: "chat/removeConversation", conversationId });
      return;
    }
    chat({
      type: "chat/patchConversation",
      conversationId,
      patch: {
        memberIds: conversation.memberIds.filter((id) => id !== memberId),
      },
    });
  };

  const setTyping = (conversationId: string, typing: boolean) => {
    if (!socket.connected) return;
    socket.emit(typing ? "typing:start" : "typing:stop", { conversationId });
  };

  const setRecording = (conversationId: string, recording: boolean) => {
    if (!socket.connected) return;
    socket.emit(recording ? "recording:start" : "recording:stop", {
      conversationId,
    });
  };

  return {
    sendMessage,
    deleteMessage,
    markConversationRead,
    togglePinConversation,
    createConversation,
    updateGroup,
    updateGroupImage,
    removeGroupImage,
    addGroupMembers,
    removeGroupMember,
    setTyping,
    setRecording,
  };
}
