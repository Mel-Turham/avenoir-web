import { API_ROUTES } from "@/core/api/api-routes";
import { endpoint } from "@/core/api/endpoint";
import { buildPath } from "@/core/api/path";
import type {
  CreateMailAccountInput,
  MailAccount,
  MailAccountsPayload,
  MailDiscovery,
  MailFolder,
  MailMessage,
  MailSummary,
  MessageListQuery,
  MessagePage,
  UnifiedInboxPage,
  UpdateMailAccountInput,
  UpdateMessageInput,
} from "@/features/mail/types";
import type { ApiSuccess } from "@/shared/types/api";

type AccountParams = { accountId: string };
type MessageParams = AccountParams & { messageId: string };

const account = (params: AccountParams) =>
  buildPath(API_ROUTES.mail.account, params);
const folders = (params: AccountParams) =>
  buildPath(API_ROUTES.mail.folders, params);
const messages = (params: AccountParams) =>
  buildPath(API_ROUTES.mail.messages, params);
const message = (params: MessageParams) =>
  buildPath(API_ROUTES.mail.message, params);

export const attachmentPath = (
  params: MessageParams & { attachmentId: string },
) => buildPath(API_ROUTES.mail.attachment, params);

export type MailConnectPath =
  | typeof API_ROUTES.integrations.outlookMailConnect
  | typeof API_ROUTES.integrations.gmailConnect;

export const mailEndpoints = {
  discover: endpoint<
    ApiSuccess<{ discovery: MailDiscovery }>,
    { email: string }
  >()("post", API_ROUTES.mail.discover),
  accounts: endpoint<ApiSuccess<MailAccountsPayload>>()(
    "get",
    API_ROUTES.mail.accounts,
  ),
  createAccount: endpoint<
    ApiSuccess<{ account: MailAccount }>,
    CreateMailAccountInput
  >()("post", API_ROUTES.mail.accounts),
  updateAccount: endpoint<
    ApiSuccess<{ account: MailAccount }>,
    UpdateMailAccountInput,
    AccountParams
  >()("patch", account),
  deleteAccount: endpoint<void, never, AccountParams>()("delete", account),
  inbox: endpoint<
    ApiSuccess<UnifiedInboxPage>,
    never,
    never,
    Pick<MessageListQuery, "unread" | "limit" | "cursor">
  >()("get", API_ROUTES.mail.inbox),
  folders: endpoint<
    ApiSuccess<{ folders: MailFolder[] }>,
    never,
    AccountParams
  >()("get", folders),
  messages: endpoint<
    ApiSuccess<MessagePage>,
    never,
    AccountParams,
    MessageListQuery
  >()("get", messages),
  message: endpoint<
    ApiSuccess<{ message: MailMessage }>,
    never,
    MessageParams,
    { images?: boolean }
  >()("get", message),
  thread: endpoint<
    ApiSuccess<{ messages: MailMessage[] }>,
    never,
    MessageParams,
    { images?: boolean }
  >()("get", (params) => buildPath(API_ROUTES.mail.thread, params)),
  updateMessage: endpoint<
    ApiSuccess<{ message: MailSummary }>,
    UpdateMessageInput,
    MessageParams
  >()("patch", message),
  send: endpoint<ApiSuccess<{ sent: true }>, FormData, AccountParams>()(
    "post",
    messages,
  ),
  reply: endpoint<ApiSuccess<{ sent: true }>, FormData, MessageParams>()(
    "post",
    (params) => `${message(params)}/reply`,
  ),
  forward: endpoint<ApiSuccess<{ sent: true }>, FormData, MessageParams>()(
    "post",
    (params) => `${message(params)}/forward`,
  ),
  deleteMessage: endpoint<
    void,
    never,
    MessageParams,
    { permanent?: boolean }
  >()("delete", message),
  connectOutlook: endpoint<ApiSuccess<{ url: string }>>()(
    "post",
    API_ROUTES.integrations.outlookMailConnect,
  ),
  connectGmail: endpoint<ApiSuccess<{ url: string }>>()(
    "post",
    API_ROUTES.integrations.gmailConnect,
  ),
};
