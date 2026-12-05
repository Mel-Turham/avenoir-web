"use client";

import { PencilEdit02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";
import { sileo } from "sileo";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/core/api/api-error";
import { MailAccountDialog } from "@/features/mail/components/mail-account-dialog";
import { BrandIcon } from "@/features/mail/components/mail-accounts";
import { MailComposer } from "@/features/mail/components/mail-composer";
import {
  type FolderCount,
  MailFolders,
} from "@/features/mail/components/mail-folders";
import { MailList } from "@/features/mail/components/mail-list";
import { MailReader } from "@/features/mail/components/mail-reader";
import { MailSkeleton } from "@/features/mail/components/mail-skeleton";
import {
  useMailAccountList,
  useMailAccounts,
  useMailScope,
  useReconnectMailAccount,
} from "@/features/mail/hooks/use-mail-accounts";
import {
  useInboxUnread,
  useMailFolders,
  useMailMessages,
  useRefreshMail,
  useUnifiedInbox,
  useUpdateMessage,
} from "@/features/mail/hooks/use-mail-messages";
import { emptyDraft, isOutgoing } from "@/features/mail/lib/mail";
import { useMailStore } from "@/features/mail/store/mail-store";
import type {
  ListedMail,
  MailAccount,
  MailFilter,
  MailFolder,
} from "@/features/mail/types";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { cn } from "@/lib/utils";

const placeholderFolder = (name: string): MailFolder => ({
  id: "inbox",
  name,
  role: "inbox",
  parentId: null,
  childCount: 0,
  unreadCount: 0,
  totalCount: 0,
});

const INBOX = placeholderFolder("Boîte de réception");
const ALL_INBOXES = placeholderFolder("Toutes les boîtes");

const keyOf = (message: ListedMail) => `${message.accountId}:${message.id}`;

const unreadLabel = (count: number) =>
  count === 0 ? "tout est lu" : `${count} non lu${count > 1 ? "s" : ""}`;

const folderCount = (folder: MailFolder) =>
  folder.role === "drafts"
    ? folder.totalCount
    : folder.role === "deleted" || folder.role === "sent"
      ? 0
      : folder.unreadCount;

export function MailView() {
  const accounts = useMailAccounts();
  const list = useMailAccountList();
  const { unified, account } = useMailScope();
  const writable = list.filter((a) => a.status === "active");
  const unread = useInboxUnread(
    unified ? writable.map((a) => a.id) : account ? [account.id] : [],
  );
  const totalUnread = Object.values(unread).reduce((a, b) => a + b, 0);
  const openCompose = useMailStore((s) => s.openCompose);
  const sender = unified ? writable[0] : account;
  const canWrite = sender?.status === "active";

  if (accounts.isPending) return <MailSkeleton />;

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title="E-mails"
        description={
          unified
            ? `Toutes les boîtes · ${unreadLabel(totalUnread)}`
            : account
              ? `${account.email} · ${
                  account.status === "active"
                    ? unreadLabel(totalUnread)
                    : "reconnexion nécessaire"
                }`
              : accounts.isError
                ? undefined
                : "Aucun compte connecté"
        }
        actions={
          sender && (
            <Button
              disabled={!canWrite}
              onClick={() => openCompose(emptyDraft(sender.id))}
            >
              <HugeiconsIcon icon={PencilEdit02Icon} />
              <span className="hidden sm:inline">Nouveau message</span>
            </Button>
          )
        }
      />

      {accounts.isError ? (
        <div className="flex min-h-0 flex-1 p-2 md:p-4">
          <EmptyState
            illustration="loadFailed"
            className="flex-1 surface-card"
            title="Impossible de charger vos comptes"
            description={ApiError.from(accounts.error).message}
            action={
              <Button
                variant="outline"
                loading={accounts.isRefetching}
                onClick={() => accounts.refetch()}
              >
                Réessayer
              </Button>
            }
          />
        </div>
      ) : unified ? (
        <Mailbox key="all" account={null} />
      ) : account ? (
        <Mailbox key={account.id} account={account} />
      ) : (
        <NoAccount />
      )}

      <MailComposer />
      <MailAccountDialog />
    </div>
  );
}

function Mailbox({ account }: { account: MailAccount | null }) {
  const unified = account === null;
  const connected = unified || account.status === "active";
  const { folders } = useMailFolders(connected ? (account?.id ?? null) : null);
  const updateMessage = useUpdateMessage();
  const refreshMail = useRefreshMail();
  const [folderId, setFolderId] = useState<string | null>(null);
  const [filter, setFilter] = useState<MailFilter>("all");
  const [query, setQuery] = useState("");
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const search = useDebouncedValue(query.trim(), 350);
  const unreadOnly = filter === "unread";

  const accountList = useMailMessages(
    account?.id ?? "",
    folderId ?? "inbox",
    { search, unread: unreadOnly },
    !unified && connected,
  );
  const unifiedList = useUnifiedInbox(unreadOnly, unified);
  const list = unified ? unifiedList : accountList;

  const folder = unified
    ? ALL_INBOXES
    : ((folderId
        ? folders.find((f) => f.id === folderId)
        : folders.find((f) => f.role === "inbox")) ?? INBOX);
  const counts: FolderCount[] = folders.map((f) => ({
    folder: f,
    count: folderCount(f),
  }));
  const visible = list.messages;
  const index = visible.findIndex((m) => keyOf(m) === activeKey);
  const active = index >= 0 ? visible[index] : null;

  function select(message: ListedMail | undefined) {
    if (!message) return;
    setActiveKey(keyOf(message));
    if (message.isRead) return;
    updateMessage.mutate({
      accountId: message.accountId,
      messageId: message.id,
      input: { isRead: true },
    });
  }

  function changeFolder(id: string) {
    setFolderId(id);
    setActiveKey(null);
    setQuery("");
    setFilter("all");
  }

  async function refresh() {
    setRefreshing(true);
    try {
      await refreshMail(account?.id ?? null);
    } catch (error) {
      sileo.error({
        title: "Actualisation impossible",
        description: ApiError.from(error).message,
      });
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <div className="flex min-h-0 flex-1 gap-3 p-2 md:p-4">
      <MailFolders
        folders={connected ? counts : []}
        activeId={folder.id}
        onSelect={changeFolder}
      />

      {!connected && account ? (
        <Reconnect account={account} />
      ) : (
        <>
          <section
            aria-label={folder.name}
            className={cn(
              "min-h-0 w-full flex-col overflow-hidden surface-card md:flex md:w-80 md:shrink-0 xl:w-96",
              active ? "hidden" : "flex",
            )}
          >
            <MailList
              folder={folder}
              folders={counts}
              messages={visible}
              activeKey={activeKey}
              filter={filter}
              query={query}
              searchable={!unified}
              outgoing={isOutgoing(folder)}
              showAccount={unified}
              status={
                list.isPending ? "loading" : list.isError ? "error" : "ready"
              }
              error={list.isError ? ApiError.from(list.error).message : null}
              failures={list.failures}
              hasMore={Boolean(list.hasNextPage)}
              loadingMore={list.isFetchingNextPage}
              refreshing={refreshing}
              onLoadMore={() => list.fetchNextPage()}
              onRetry={() => list.refetch()}
              onRefresh={refresh}
              onFilterChange={setFilter}
              onQueryChange={setQuery}
              onFolderChange={changeFolder}
              onSelect={select}
            />
          </section>

          <main
            className={cn(
              "min-h-0 min-w-0 flex-1 flex-col overflow-hidden surface-card",
              active ? "flex" : "hidden md:flex",
            )}
          >
            {active ? (
              <MailReader
                key={keyOf(active)}
                message={active}
                position={index + 1}
                total={visible.length}
                onBack={() => setActiveKey(null)}
                onPrev={
                  index > 0 ? () => select(visible[index - 1]) : undefined
                }
                onNext={
                  index < visible.length - 1
                    ? () => select(visible[index + 1])
                    : undefined
                }
              />
            ) : (
              <EmptyState
                illustration="nothing"
                className="flex-1 bg-muted/30"
                title="Aucun e-mail sélectionné"
                description="Choisissez un e-mail dans la liste pour le lire, y répondre ou le classer."
              />
            )}
          </main>
        </>
      )}
    </div>
  );
}

function Reconnect({ account }: { account: MailAccount }) {
  const { reconnect, pending } = useReconnectMailAccount();

  return (
    <main className="flex min-h-0 min-w-0 flex-1 overflow-hidden surface-card">
      <EmptyState
        illustration="sessionExpired"
        className="flex-1 bg-muted/30"
        title="Reconnexion nécessaire"
        description={
          account.lastError ??
          `Avenoir n’a plus accès à ${account.email}. Reconnectez le compte pour retrouver vos e-mails.`
        }
        action={
          <Button loading={pending} onClick={() => reconnect(account)}>
            <BrandIcon brand={account.brand.key} className="size-4" />
            Reconnecter le compte
          </Button>
        }
      />
    </main>
  );
}

function NoAccount() {
  const openAccountDialog = useMailStore((s) => s.openAccountDialog);
  const maxAccounts = useMailAccounts().data?.maxAccounts ?? 5;

  return (
    <div className="flex min-h-0 flex-1 p-2 md:p-4">
      <EmptyState
        illustration="emptyFolder"
        className="flex-1 surface-card"
        title="Vos e-mails, dans Avenoir"
        description={`Connectez jusqu’à ${maxAccounts} boîtes mail : Outlook, Gmail, iCloud ou votre adresse pro. Vos messages restent chez votre fournisseur.`}
        action={
          <Button onClick={() => openAccountDialog({ mode: "add" })}>
            Ajouter une boîte mail
          </Button>
        }
      />
    </div>
  );
}
