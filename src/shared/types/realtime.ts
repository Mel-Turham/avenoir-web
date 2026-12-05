import type { MailSummary } from "@/features/mail/types";
import type { ApiErrorDetail } from "@/shared/types/api";
import type { ApiConversation, ApiMessage } from "@/shared/types/chat";
import type { UserColor } from "@/shared/types/user";

export type AckResponse<T = unknown> =
  | { ok: true; data: T }
  | {
      ok: false;
      error: { status: number; message: string; errors?: ApiErrorDetail[] };
    };

type ConversationRef = { conversationId: string };

export type ApiNotification = {
  id: string;
  workspaceId: string;
  actorId?: string;
  createdAt: string;
  readAt: string | null;
  archivedAt: string | null;
  payload: unknown;
};

export type ApiPresence = {
  userId: string;
  online: boolean;
  lastSeenAt: string | null;
};

export type ServerToClientEvents = {
  "mail:received": (payload: {
    accountId: string;
    message: MailSummary;
  }) => void;
  "mail:changed": (payload: {
    accountId: string;
    ids: string[];
    removed: string[];
  }) => void;
  "session:expired": () => void;
  "session:revoked": () => void;
  "calendar:synced": (payload: {
    workspaceId: string;
    syncedAt: string;
  }) => void;
  "chat:ready": (payload: { conversationIds: string[] }) => void;
  "conversation:new": (payload: ApiConversation) => void;
  "conversation:updated": (
    payload: ConversationRef & {
      name: string | null;
      description: string | null;
      color: UserColor | null;
      image: string | null;
    },
  ) => void;
  "conversation:pinned": (
    payload: ConversationRef & { pinned: boolean },
  ) => void;
  "conversation:read": (
    payload: ConversationRef & { userId: string; readAt: string },
  ) => void;
  "conversation:removed": (payload: ConversationRef) => void;
  "conversation:members": (
    payload: ConversationRef & { memberIds: string[] },
  ) => void;
  "conversation:member-removed": (
    payload: ConversationRef & { userId: string },
  ) => void;
  "message:new": (payload: { message: ApiMessage; clientId?: string }) => void;
  "message:deleted": (payload: ConversationRef & { messageId: string }) => void;
  typing: (
    payload: ConversationRef & { userId: string; typing: boolean },
  ) => void;
  recording: (
    payload: ConversationRef & { userId: string; recording: boolean },
  ) => void;
  presence: (payload: ApiPresence) => void;
  "notification:new": (payload: ApiNotification) => void;
  "notification:updated": (payload: ApiNotification) => void;
  "notification:deleted": (payload: { id: string }) => void;
  "notification:read-all": (payload: { ids: string[]; readAt: string }) => void;
};

type ClientEvent = (
  payload: unknown,
  ack?: (response: AckResponse) => void,
) => void;

export type ClientToServerEvents = {
  "message:send": ClientEvent;
  "message:delete": ClientEvent;
  "conversation:read": ClientEvent;
  "typing:start": ClientEvent;
  "typing:stop": ClientEvent;
  "recording:start": ClientEvent;
  "recording:stop": ClientEvent;
  "presence:workspace": ClientEvent;
  "session:refresh": ClientEvent;
};

export type ClientEventName = keyof ClientToServerEvents;
