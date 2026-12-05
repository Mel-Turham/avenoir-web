"use client";

import {
  type InfiniteData,
  type QueryClient,
  useInfiniteQuery,
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { queryKeys } from "@/core/query/query-keys";
import { mailMessagesApi } from "@/features/mail/api/mail.api";
import type {
  ListedMail,
  MailAttachment,
  MailFolder,
  StoredMail,
} from "@/features/mail/types";

type ListPage = { messages: ListedMail[]; nextCursor: string | null };
type Lists = InfiniteData<ListPage, string | undefined>;

const NO_FOLDERS: MailFolder[] = [];
const NO_MESSAGES: ListedMail[] = [];
const PAGE_SIZE = 25;
const NO_FAILURES: { accountId: string; message: string }[] = [];

export function useMailFolders(accountId: string | null) {
  const query = useQuery({
    queryKey: queryKeys.mail.folders(accountId ?? ""),
    queryFn: ({ signal }) =>
      mailMessagesApi.folders(accountId ?? "", signal),
    enabled: Boolean(accountId),
    staleTime: 60_000,
  });
  return { ...query, folders: query.data ?? NO_FOLDERS };
}

export function useInboxUnread(accountIds: string[]) {
  return useQueries({
    queries: accountIds.map((accountId) => ({
      queryKey: queryKeys.mail.folders(accountId),
      queryFn: ({ signal }: { signal: AbortSignal }) =>
        mailMessagesApi.folders(accountId, signal),
      staleTime: 60_000,
    })),
    combine: (results) =>
      Object.fromEntries(
        results.map((result, index) => [
          accountIds[index] ?? "",
          result.data?.find((f) => f.role === "inbox")?.unreadCount ?? 0,
        ]),
      ) as Record<string, number>,
  });
}

function flatten(data: { pages: ListPage[] } | undefined) {
  return data?.pages.flatMap((page) => page.messages) ?? NO_MESSAGES;
}

export function useMailMessages(
  accountId: string,
  folder: string,
  { search, unread }: { search: string; unread: boolean },
  enabled = true,
) {
  const query = {
    folder,
    ...(search ? { search } : unread ? { unread } : {}),
  };
  const result = useInfiniteQuery({
    queryKey: queryKeys.mail.list(accountId, query),
    queryFn: ({ pageParam, signal }) =>
      mailMessagesApi.messages(
        accountId,
        { ...query, limit: PAGE_SIZE, ...(pageParam ? { cursor: pageParam } : {}) },
        signal,
      ),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    staleTime: 30_000,
    enabled,
  });
  return { ...result, messages: flatten(result.data), failures: NO_FAILURES };
}

export function useUnifiedInbox(unread: boolean, enabled: boolean) {
  const result = useInfiniteQuery({
    queryKey: queryKeys.mail.inbox(unread),
    queryFn: ({ pageParam, signal }) =>
      mailMessagesApi.inbox(
        { ...(unread ? { unread } : {}), ...(pageParam ? { cursor: pageParam } : {}) },
        signal,
      ),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    staleTime: 30_000,
    enabled,
  });
  return {
    ...result,
    messages: flatten(result.data),
    failures: result.data?.pages[0]?.errors ?? NO_FAILURES,
  };
}

export function useMailMessage(
  message: ListedMail,
  images: boolean,
  enabled = true,
) {
  return useQuery({
    queryKey: queryKeys.mail.message(message.accountId, message.id, images),
    queryFn: ({ signal }) =>
      mailMessagesApi.message(message.accountId, message.id, images, signal),
    staleTime: 5 * 60_000,
    enabled,
  });
}

export function useMailThread(message: ListedMail, images: boolean) {
  return useQuery({
    queryKey: queryKeys.mail.thread(message.accountId, message.id, images),
    queryFn: ({ signal }) =>
      mailMessagesApi.thread(message.accountId, message.id, images, signal),
    staleTime: 60_000,
    retry: 1,
  });
}

function patchLists(
  queryClient: QueryClient,
  update: (message: ListedMail) => ListedMail | null,
) {
  queryClient.setQueriesData<Lists>(
    { queryKey: queryKeys.mail.lists() },
    (data) =>
      data && {
        ...data,
        pages: data.pages.map((page) => ({
          ...page,
          messages: page.messages.flatMap((m) => {
            const next = update(m);
            return next ? [next] : [];
          }),
        })),
      },
  );
  queryClient.setQueriesData<StoredMail>(
    { queryKey: queryKeys.mail.messages() },
    (message) => {
      if (!message) return message;
      const next = update(message);
      return next ? { ...message, ...next } : message;
    },
  );
  queryClient.setQueriesData<StoredMail[]>(
    { queryKey: queryKeys.mail.threads() },
    (thread) =>
      thread?.map((message) => {
        const next = update(message);
        return next ? { ...message, ...next } : message;
      }),
  );
}

const same = (a: ListedMail, b: { accountId: string; id: string }) =>
  a.accountId === b.accountId && a.id === b.id;

export function useUpdateMessage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: mailMessagesApi.update,
    onMutate: async ({ accountId, messageId, input }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.mail.lists() });
      const target = { accountId, id: messageId };
      patchLists(queryClient, (m) => {
        if (!same(m, target)) return m;
        if (input.folderId) return null;
        return {
          ...m,
          ...(input.isRead === undefined ? {} : { isRead: input.isRead }),
          ...(input.flagged === undefined ? {} : { flagged: input.flagged }),
        };
      });
    },
    onError: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.mail.lists() }),
    onSettled: (_, __, { accountId, input }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.mail.folders(accountId),
      });
      if (input.folderId) {
        queryClient.invalidateQueries({ queryKey: queryKeys.mail.lists() });
      }
    },
  });
}

export function useDeleteMessage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: mailMessagesApi.remove,
    onMutate: async ({ accountId, messageId }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.mail.lists() });
      patchLists(queryClient, (m) =>
        same(m, { accountId, id: messageId }) ? null : m,
      );
    },
    onSettled: (_, __, { accountId }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.mail.folders(accountId),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.mail.lists() });
    },
  });
}

export function useRefreshMail() {
  const queryClient = useQueryClient();
  return (accountId: string | null) =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.mail.lists() }),
      accountId
        ? queryClient.invalidateQueries({
            queryKey: queryKeys.mail.folders(accountId),
          })
        : queryClient.invalidateQueries({
            queryKey: [...queryKeys.mail.all, "folders"],
          }),
    ]);
}

const attachmentQuery = (
  message: { accountId: string; id: string },
  attachment: MailAttachment,
) => ({
  queryKey: queryKeys.mail.attachment(
    message.accountId,
    message.id,
    attachment.id,
  ),
  queryFn: ({ signal }: { signal: AbortSignal }) =>
    mailMessagesApi.attachment(
      {
        accountId: message.accountId,
        messageId: message.id,
        attachmentId: attachment.id,
      },
      signal,
    ),
  staleTime: Number.POSITIVE_INFINITY,
  gcTime: 5 * 60_000,
});

export function useAttachmentUrls(
  message: { accountId: string; id: string },
  attachments: MailAttachment[],
) {
  const blobs = useQueries({
    queries: attachments.map((attachment) =>
      attachmentQuery(message, attachment),
    ),
    combine: (results) => results.map((result) => result.data),
  });
  const [urls, setUrls] = useState<(string | undefined)[]>([]);
  const key = blobs.map((blob) => blob?.size ?? "").join(",");

  useEffect(() => {
    const next = blobs.map((blob) =>
      blob ? URL.createObjectURL(blob) : undefined,
    );
    setUrls(next);
    return () => {
      for (const url of next) if (url) URL.revokeObjectURL(url);
    };
  }, [key]);

  return urls;
}

export function useDownloadAttachment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      message,
      attachment,
    }: {
      message: { accountId: string; id: string };
      attachment: MailAttachment;
    }) => {
      const blob = await queryClient.fetchQuery(
        attachmentQuery(message, attachment),
      );
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = attachment.name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1_000);
    },
  });
}

export function useSendMail() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: mailMessagesApi.send,
    onSuccess: (_, { accountId }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.mail.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.mail.threads() });
      queryClient.invalidateQueries({
        queryKey: queryKeys.mail.folders(accountId),
      });
    },
  });
}
