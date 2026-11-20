import type { UserColor } from "@/shared/types/user";

export type ConversationKind = "direct" | "group";

export type AttachmentKind = "image" | "file" | "audio" | "link";

export type ApiLinkPreview = {
  siteName: string;
  title: string;
  description?: string;
  image?: string;
};

export type ApiAttachment = {
  id: string;
  kind: AttachmentKind;
  name: string;
  url?: string;
  size?: number;
  mimeType?: string;
  pages?: number;
  duration?: number;
  waveform?: number[];
  preview?: ApiLinkPreview;
};

export type ApiMessage = {
  id: string;
  conversationId: string;
  authorId: string | null;
  body: string;
  sentAt: string;
  attachments: ApiAttachment[];
  readBy: string[];
};

export type ApiConversation = {
  id: string;
  workspaceId: string;
  kind: ConversationKind;
  name?: string;
  description?: string;
  color?: UserColor;
  image?: string;
  memberIds: string[];
  pinned: boolean;
  createdById: string | null;
  createdAt: string;
  lastMessageAt: string | null;
  unreadCount: number;
  lastMessage: ApiMessage | null;
  typingIds: string[];
  recordingIds?: string[];
};
