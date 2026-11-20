import { API_ROUTES } from "@/core/api/api-routes";
import { endpoint } from "@/core/api/endpoint";
import type { WorkspaceParams } from "@/core/api/endpoints/workspaces.endpoints";
import { buildPath } from "@/core/api/path";
import type { ApiSuccess } from "@/shared/types/api";
import type {
  ApiAttachment,
  ApiConversation,
  ApiLinkPreview,
  ApiMessage,
  ConversationKind,
} from "@/shared/types/chat";
import type { UserColor } from "@/shared/types/user";

export type ConversationParams = WorkspaceParams & { conversationId: string };
export type MessageParams = ConversationParams & { messageId: string };
export type ConversationMemberParams = ConversationParams & {
  memberId: string;
};

export type CreateConversationInput = {
  kind: ConversationKind;
  memberIds: string[];
  name?: string | null;
  description?: string | null;
  color?: UserColor;
};
export type UpdateConversationInput = Partial<{
  name: string;
  description: string | null;
  color: UserColor;
}>;
export type MessageListQuery = { before?: string; limit?: number };
export type LinkInput = {
  url: string;
  name?: string;
  preview?: ApiLinkPreview;
};
export type SendMessageInput = {
  body: string;
  attachmentIds?: string[];
  link?: LinkInput;
  clientId?: string;
};

export type ConversationsResponse = ApiSuccess<{
  conversations: ApiConversation[];
}>;
export type ConversationResponse = ApiSuccess<{
  conversation: ApiConversation;
}>;
export type MessagesResponse = ApiSuccess<{
  messages: ApiMessage[];
  nextCursor: string | null;
}>;
export type MessageResponse = ApiSuccess<{ message: ApiMessage }>;
export type AttachmentsResponse = ApiSuccess<{
  attachments: ApiAttachment[];
}>;
export type ReadResponse = ApiSuccess<{ read: unknown }>;
export type PinResponse = ApiSuccess<{
  conversationId: string;
  pinned: boolean;
}>;

const conversations = (params: WorkspaceParams) =>
  buildPath(API_ROUTES.chat.conversations, params);
const conversation = (params: ConversationParams) =>
  buildPath(API_ROUTES.chat.conversation, params);
const pin = (params: ConversationParams) =>
  buildPath(API_ROUTES.chat.pin, params);
const read = (params: ConversationParams) =>
  buildPath(API_ROUTES.chat.read, params);
const messages = (params: ConversationParams) =>
  buildPath(API_ROUTES.chat.messages, params);
const message = (params: MessageParams) =>
  buildPath(API_ROUTES.chat.message, params);
const attachments = (params: ConversationParams) =>
  buildPath(API_ROUTES.chat.attachments, params);
const image = (params: ConversationParams) =>
  buildPath(API_ROUTES.chat.image, params);
const members = (params: ConversationParams) =>
  buildPath(API_ROUTES.chat.members, params);
const member = (params: ConversationMemberParams) =>
  buildPath(API_ROUTES.chat.member, params);

export const chatEndpoints = {
  conversations: endpoint<ConversationsResponse, never, WorkspaceParams>()(
    "get",
    conversations,
  ),
  createConversation: endpoint<
    ConversationResponse,
    CreateConversationInput,
    WorkspaceParams
  >()("post", conversations),
  updateConversation: endpoint<
    ConversationResponse,
    UpdateConversationInput,
    ConversationParams
  >()("patch", conversation),
  updateImage: endpoint<ConversationResponse, FormData, ConversationParams>()(
    "put",
    image,
  ),
  removeImage: endpoint<ConversationResponse, never, ConversationParams>()(
    "delete",
    image,
  ),
  addMembers: endpoint<
    ConversationResponse,
    { memberIds: string[] },
    ConversationParams
  >()("post", members),
  removeMember: endpoint<void, never, ConversationMemberParams>()(
    "delete",
    member,
  ),
  pin: endpoint<PinResponse, { pinned: boolean }, ConversationParams>()(
    "put",
    pin,
  ),
  read: endpoint<ReadResponse, never, ConversationParams>()("post", read),
  messages: endpoint<
    MessagesResponse,
    never,
    ConversationParams,
    MessageListQuery
  >()("get", messages),
  sendMessage: endpoint<
    MessageResponse,
    SendMessageInput,
    ConversationParams
  >()("post", messages),
  deleteMessage: endpoint<void, never, MessageParams>()("delete", message),
  upload: endpoint<AttachmentsResponse, FormData, ConversationParams>()(
    "post",
    attachments,
  ),
};
