import type { MessageListQuery } from "@/features/mail/types";
export const queryKeys = {
  auth: {
    all: ["auth"] as const,
    session: () => [...queryKeys.auth.all, "session"] as const,
  },
  users: {
    all: ["users"] as const,
    me: () => [...queryKeys.users.all, "me"] as const,
    sessions: () => [...queryKeys.users.all, "sessions"] as const,
  },
  workspaces: {
    all: ["workspaces"] as const,
    list: () => [...queryKeys.workspaces.all, "list"] as const,
    members: (workspaceId: string) =>
      [...queryKeys.workspaces.all, "members", workspaceId] as const,
    invitations: (workspaceId: string) =>
      [...queryKeys.workspaces.all, "invitations", workspaceId] as const,
  },
  integrations: {
    all: ["integrations"] as const,
    status: () => [...queryKeys.integrations.all, "status"] as const,
  },
  stats: {
    all: ["stats"] as const,
    dashboard: (workspaceId: string) =>
      [...queryKeys.stats.all, "dashboard", workspaceId] as const,
    team: (workspaceId: string) =>
      [...queryKeys.stats.all, "team", workspaceId] as const,
    categories: (workspaceId: string) =>
      [...queryKeys.stats.all, "categories", workspaceId] as const,
  },
  events: {
    all: ["events"] as const,
    list: (workspaceId: string) =>
      [...queryKeys.events.all, "list", workspaceId] as const,
  },
  mail: {
    all: ["mail"] as const,
    accounts: () => [...queryKeys.mail.all, "accounts"] as const,
    folders: (accountId: string) =>
      [...queryKeys.mail.all, "folders", accountId] as const,
    lists: () => [...queryKeys.mail.all, "lists"] as const,
    list: (accountId: string, query: MessageListQuery) =>
      [...queryKeys.mail.lists(), accountId, query] as const,
    inbox: (unread: boolean) =>
      [...queryKeys.mail.lists(), "unified", { unread }] as const,
    messages: () => [...queryKeys.mail.all, "message"] as const,
    message: (accountId: string, messageId: string, images: boolean) =>
      [...queryKeys.mail.messages(), accountId, messageId, { images }] as const,
    threads: () => [...queryKeys.mail.all, "thread"] as const,
    thread: (accountId: string, messageId: string, images: boolean) =>
      [...queryKeys.mail.threads(), accountId, messageId, { images }] as const,
    attachment: (accountId: string, messageId: string, attachmentId: string) =>
      [
        ...queryKeys.mail.all,
        "attachment",
        accountId,
        messageId,
        attachmentId,
      ] as const,
  },
  chat: {
    all: ["chat"] as const,
    conversations: (workspaceId: string) =>
      [...queryKeys.chat.all, "conversations", workspaceId] as const,
    messages: (conversationId: string) =>
      [...queryKeys.chat.all, "messages", conversationId] as const,
  },
  notifications: {
    all: ["notifications"] as const,
    list: (filter: string) =>
      [...queryKeys.notifications.all, "list", filter] as const,
  },
  invitations: {
    all: ["invitations"] as const,
    received: () => [...queryKeys.invitations.all, "received"] as const,
    link: (token: string) =>
      [...queryKeys.invitations.all, "link", token] as const,
  },
  categories: {
    all: ["categories"] as const,
    list: (workspaceId: string) =>
      [...queryKeys.categories.all, "list", workspaceId] as const,
  },
  taskColumns: {
    all: ["task-columns"] as const,
    list: (workspaceId: string) =>
      [...queryKeys.taskColumns.all, "list", workspaceId] as const,
  },
  tasks: {
    all: ["tasks"] as const,
    list: (workspaceId: string) =>
      [...queryKeys.tasks.all, "list", workspaceId] as const,
  },
  timezones: {
    all: ["timezones"] as const,
    list: (search: string) =>
      [...queryKeys.timezones.all, "list", search] as const,
  },
};
