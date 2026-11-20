import type { ColorKey } from "@/lib/colors";

export type ConversationKind = "direct" | "group";

export type Conversation = {
  id: string;
  kind: ConversationKind;
  name?: string;
  description?: string;
  color?: ColorKey;
  image?: string;
  memberIds: string[];
  pinned: boolean;
  createdById: string | null;
  createdAt: string;
  typingIds: string[];
  recordingIds?: string[];
  unreadCount?: number;
  lastMessageAt?: string | null;
};

export type AttachmentKind = "image" | "file" | "audio" | "link";

export type LinkPreview = {
  siteName: string;
  title: string;
  description?: string;
  image?: string;
};

export type Attachment = {
  id: string;
  kind: AttachmentKind;
  name: string;
  url?: string;
  size?: number;
  mimeType?: string;
  pages?: number;
  duration?: number;
  waveform?: number[];
  preview?: LinkPreview;
};

export type Message = {
  id: string;
  conversationId: string;
  authorId: string;
  body: string;
  sentAt: string;
  attachments: Attachment[];
  readBy: string[];
};

export type ChatFilter = "all" | ConversationKind;

export type ConversationDraft = {
  kind: ConversationKind;
  memberIds: string[];
  name?: string;
  description?: string;
};
