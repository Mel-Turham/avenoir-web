"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { sileo } from "sileo";
import { ApiError } from "@/core/api/api-error";
import { queryKeys } from "@/core/query/query-keys";
import {
  isOAuthProvider,
  mailApi,
  type OAuthMailProvider,
} from "@/features/mail/api/mail.api";
import { useInboxUnread } from "@/features/mail/hooks/use-mail-messages";
import { UNIFIED_INBOX, useMailStore } from "@/features/mail/store/mail-store";
import type { MailAccount, MailAccountsPayload } from "@/features/mail/types";

const NO_ACCOUNTS: MailAccount[] = [];

export function useMailAccounts() {
  return useQuery({
    queryKey: queryKeys.mail.accounts(),
    queryFn: ({ signal }) => mailApi.accounts(signal),
  });
}

export function useMailAccountList() {
  return useMailAccounts().data?.accounts ?? NO_ACCOUNTS;
}

export function useMailScope() {
  const accounts = useMailAccountList();
  const activeId = useMailStore((s) => s.activeAccountId);
  const unified = activeId === UNIFIED_INBOX && accounts.length > 1;
  const account = unified
    ? null
    : (accounts.find((a) => a.id === activeId) ?? accounts[0] ?? null);
  return { unified, account };
}

export function useActiveMailAccount() {
  return useMailScope().account;
}

function useUpdateAccounts() {
  const queryClient = useQueryClient();
  return (update: (accounts: MailAccount[]) => MailAccount[]) =>
    queryClient.setQueryData<MailAccountsPayload>(
      queryKeys.mail.accounts(),
      (payload) =>
        payload && { ...payload, accounts: update(payload.accounts) },
    );
}

export function useConnectMailProvider() {
  return useMutation({
    mutationFn: (provider: OAuthMailProvider) => mailApi.connect(provider),
    onSuccess: (url) => window.location.assign(url),
    onError: (error) =>
      sileo.error({
        title: "Connexion impossible",
        description: ApiError.from(error).message,
      }),
  });
}

export function useDiscoverMail() {
  return useMutation({ mutationFn: mailApi.discover });
}

export function useCreateMailAccount() {
  const updateAccounts = useUpdateAccounts();
  const setActiveAccount = useMailStore((s) => s.setActiveAccount);
  return useMutation({
    mutationFn: mailApi.createAccount,
    onSuccess: (account) => {
      updateAccounts((accounts) => [...accounts, account]);
      setActiveAccount(account.id);
    },
  });
}

export function useUpdateMailAccount() {
  const updateAccounts = useUpdateAccounts();
  return useMutation({
    mutationFn: mailApi.updateAccount,
    onSuccess: (account) =>
      updateAccounts((accounts) =>
        accounts.map((a) => (a.id === account.id ? account : a)),
      ),
  });
}

export function useDeleteMailAccount() {
  const updateAccounts = useUpdateAccounts();
  return useMutation({
    mutationFn: mailApi.deleteAccount,
    onSuccess: (_, accountId) =>
      updateAccounts((accounts) => accounts.filter((a) => a.id !== accountId)),
  });
}

export function useUnreadMailCount(enabled = true) {
  const { data } = useQuery({
    queryKey: queryKeys.mail.accounts(),
    queryFn: ({ signal }) => mailApi.accounts(signal),
    enabled,
  });
  const ids = enabled
    ? (data?.accounts ?? NO_ACCOUNTS)
        .filter((a) => a.status === "active")
        .map((a) => a.id)
    : [];
  const unread = useInboxUnread(ids);
  return Object.values(unread).reduce((sum, count) => sum + count, 0);
}

export function useReconnectMailAccount() {
  const connect = useConnectMailProvider();
  const openAccountDialog = useMailStore((s) => s.openAccountDialog);
  return {
    pending: connect.isPending,
    reconnect: (account: MailAccount) => {
      if (isOAuthProvider(account.provider)) {
        connect.mutate(account.provider);
        return;
      }
      openAccountDialog({ mode: "edit", accountId: account.id });
    },
  };
}
