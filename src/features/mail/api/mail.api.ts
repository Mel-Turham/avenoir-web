import { isAxiosError } from "axios";
import { ApiError } from "@/core/api/api-error";
import {
  apiRequest,
  getAccessToken,
  http,
  refreshAccessToken,
} from "@/core/api/client";
import { endpoints } from "@/core/api/endpoints";
import { attachmentPath } from "@/core/api/endpoints/mail.endpoints";
import type {
  ComposeMode,
  CreateMailAccountInput,
  ListedMail,
  MailAddress,
  MailDiscovery,
  MailProviderName,
  MessageListQuery,
  StoredMail,
  UpdateMailAccountInput,
  UpdateMessageInput,
} from "@/features/mail/types";

const CONNECT = {
  outlook: endpoints.mail.connectOutlook,
  gmail: endpoints.mail.connectGmail,
} as const;

export type OAuthMailProvider = keyof typeof CONNECT;

export const isOAuthProvider = (
  provider: MailProviderName,
): provider is OAuthMailProvider => provider in CONNECT;

export const mailApi = {
  accounts: async (signal?: AbortSignal) => {
    const { accounts, maxAccounts, providers } = await apiRequest(
      endpoints.mail.accounts,
      { signal },
    );
    return { accounts, maxAccounts, providers };
  },
  discover: async (email: string): Promise<MailDiscovery> =>
    (await apiRequest(endpoints.mail.discover, { body: { email } })).discovery,
  createAccount: async (input: CreateMailAccountInput) =>
    (await apiRequest(endpoints.mail.createAccount, { body: input })).account,
  updateAccount: async ({
    accountId,
    input,
  }: {
    accountId: string;
    input: UpdateMailAccountInput;
  }) =>
    (
      await apiRequest(endpoints.mail.updateAccount, {
        params: { accountId },
        body: input,
      })
    ).account,
  deleteAccount: (accountId: string) =>
    apiRequest(endpoints.mail.deleteAccount, { params: { accountId } }),
  connect: async (provider: OAuthMailProvider) =>
    (await apiRequest(CONNECT[provider])).url,
};

const toRecipients = (list: MailAddress[]) =>
  list.map((a) =>
    a.name ? { email: a.email, name: a.name } : { email: a.email },
  );

const formOf = (message: Record<string, unknown>, files: File[]) => {
  const form = new FormData();
  form.append("message", JSON.stringify(message));
  for (const file of files) form.append("files", file, file.name);
  return form;
};

export type OutgoingMail = {
  accountId: string;
  mode: ComposeMode;
  sourceId?: string;
  to: MailAddress[];
  cc: MailAddress[];
  subject: string;
  body: string;
  files: File[];
};

export const mailMessagesApi = {
  send: ({
    accountId,
    mode,
    sourceId,
    to,
    cc,
    subject,
    body,
    files,
  }: OutgoingMail) => {
    const text = { body, bodyType: "text" };
    if (mode === "new" || !sourceId) {
      return apiRequest(endpoints.mail.send, {
        params: { accountId },
        body: formOf(
          { to: toRecipients(to), cc: toRecipients(cc), subject, ...text },
          files,
        ),
      });
    }
    const params = { accountId, messageId: sourceId };
    if (mode === "forward") {
      return apiRequest(endpoints.mail.forward, {
        params,
        body: formOf(
          { to: toRecipients(to), cc: toRecipients(cc), ...text },
          files,
        ),
      });
    }
    return apiRequest(endpoints.mail.reply, {
      params,
      body: formOf(
        { replyAll: mode === "replyAll", cc: toRecipients(cc), ...text },
        files,
      ),
    });
  },
  inbox: (query: { unread?: boolean; cursor?: string }, signal?: AbortSignal) =>
    apiRequest(endpoints.mail.inbox, { query, signal }),
  folders: async (accountId: string, signal?: AbortSignal) =>
    (
      await apiRequest(endpoints.mail.folders, {
        params: { accountId },
        signal,
      })
    ).folders.map((folder) =>
      folder.role === "inbox"
        ? { ...folder, name: "Boîte de réception" }
        : folder,
    ),
  messages: async (
    accountId: string,
    query: MessageListQuery,
    signal?: AbortSignal,
  ) => {
    const page = await apiRequest(endpoints.mail.messages, {
      params: { accountId },
      query,
      signal,
    });
    return {
      nextCursor: page.nextCursor,
      messages: page.messages.map((m): ListedMail => ({ ...m, accountId })),
    };
  },
  message: async (
    accountId: string,
    messageId: string,
    images: boolean,
    signal?: AbortSignal,
  ): Promise<StoredMail> => {
    const { message } = await apiRequest(endpoints.mail.message, {
      params: { accountId, messageId },
      query: images ? { images } : {},
      signal,
    });
    return { ...message, accountId };
  },
  thread: async (
    accountId: string,
    messageId: string,
    images: boolean,
    signal?: AbortSignal,
  ): Promise<StoredMail[]> => {
    const { messages } = await apiRequest(endpoints.mail.thread, {
      params: { accountId, messageId },
      query: images ? { images } : {},
      signal,
    });
    return messages.map((message) => ({ ...message, accountId }));
  },
  update: async ({
    accountId,
    messageId,
    input,
  }: {
    accountId: string;
    messageId: string;
    input: UpdateMessageInput;
  }): Promise<ListedMail> => {
    const { message } = await apiRequest(endpoints.mail.updateMessage, {
      params: { accountId, messageId },
      body: input,
    });
    return { ...message, accountId };
  },
  remove: ({
    accountId,
    messageId,
    permanent,
  }: {
    accountId: string;
    messageId: string;
    permanent: boolean;
  }) =>
    apiRequest(endpoints.mail.deleteMessage, {
      params: { accountId, messageId },
      query: permanent ? { permanent } : {},
    }),
  attachment: async (
    params: { accountId: string; messageId: string; attachmentId: string },
    signal?: AbortSignal,
  ) => {
    const url = attachmentPath(params);
    const send = (token: string | null) =>
      http.get<Blob>(url, {
        responseType: "blob",
        signal,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
    try {
      return (await send(getAccessToken())).data;
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 401) {
        const token = await refreshAccessToken();
        if (token) return (await send(token)).data;
      }
      throw ApiError.from(error);
    }
  },
};
