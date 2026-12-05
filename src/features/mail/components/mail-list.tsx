"use client";

import {
  Attachment01Icon,
  Flag02Icon,
  InboxIcon,
  Loading03Icon,
  RefreshIcon,
  Search01Icon,
  Tick02Icon,
  UnfoldMoreIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useRef } from "react";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BrandIcon } from "@/features/mail/components/mail-accounts";
import type { FolderCount } from "@/features/mail/components/mail-folders";
import { MailListItemsSkeleton } from "@/features/mail/components/mail-skeleton";
import { SenderAvatar } from "@/features/mail/components/sender-avatar";
import {
  useMailAccountList,
  useMailScope,
} from "@/features/mail/hooks/use-mail-accounts";
import {
  counterpart,
  folderIcon,
  listTime,
  messageDate,
} from "@/features/mail/lib/mail";
import { UNIFIED_INBOX, useMailStore } from "@/features/mail/store/mail-store";
import type { ListedMail, MailFilter, MailFolder } from "@/features/mail/types";
import { useNow } from "@/hooks/use-now";
import { cn } from "@/lib/utils";

export function MailList({
  folder,
  folders,
  messages,
  activeKey,
  filter,
  query,
  searchable,
  outgoing,
  showAccount,
  status,
  error,
  failures,
  hasMore,
  loadingMore,
  refreshing,
  onLoadMore,
  onRetry,
  onRefresh,
  onFilterChange,
  onQueryChange,
  onFolderChange,
  onSelect,
}: {
  folder: MailFolder;
  folders: FolderCount[];
  messages: ListedMail[];
  activeKey: string | null;
  filter: MailFilter;
  query: string;
  searchable: boolean;
  outgoing: boolean;
  showAccount: boolean;
  status: "loading" | "error" | "ready";
  error: string | null;
  failures: { accountId: string; message: string }[];
  hasMore: boolean;
  loadingMore: boolean;
  refreshing: boolean;
  onLoadMore: () => void;
  onRetry: () => void;
  onRefresh: () => void;
  onFilterChange: (filter: MailFilter) => void;
  onQueryChange: (query: string) => void;
  onFolderChange: (id: string) => void;
  onSelect: (message: ListedMail) => void;
}) {
  const accounts = useMailAccountList();
  const { unified, account: current } = useMailScope();
  const setActiveAccount = useMailStore((s) => s.setActiveAccount);
  const searching = query.trim().length > 0;
  const sentinel = useRef<HTMLLIElement>(null);
  const emails = Object.fromEntries(accounts.map((a) => [a.id, a.email]));

  useEffect(() => {
    const node = sentinel.current;
    if (!node || !hasMore || loadingMore) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) onLoadMore();
      },
      { rootMargin: "240px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, loadingMore, onLoadMore]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-col gap-3 p-3">
        <div className="flex items-center gap-1 pl-1">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  className="-ml-2 min-w-0 gap-1 px-2 text-base font-semibold lg:pointer-events-none"
                />
              }
            >
              <span className="truncate">{folder.name}</span>
              <HugeiconsIcon
                icon={UnfoldMoreIcon}
                className="text-muted-foreground lg:hidden"
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-64">
              {accounts.length > 1 && (
                <>
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>Comptes</DropdownMenuLabel>
                    <DropdownMenuItem
                      onClick={() => setActiveAccount(UNIFIED_INBOX)}
                    >
                      <HugeiconsIcon icon={InboxIcon} />
                      <span className="flex-1 truncate">Toutes les boîtes</span>
                      {unified && (
                        <HugeiconsIcon
                          icon={Tick02Icon}
                          className="text-primary"
                        />
                      )}
                    </DropdownMenuItem>
                    {accounts.map((account) => (
                      <DropdownMenuItem
                        key={account.id}
                        onClick={() => setActiveAccount(account.id)}
                      >
                        <BrandIcon
                          brand={account.brand.key}
                          className="size-4"
                        />
                        <span className="flex-1 truncate">{account.email}</span>
                        {account.id === current?.id && (
                          <HugeiconsIcon
                            icon={Tick02Icon}
                            className="text-primary"
                          />
                        )}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuGroup>
                  {folders.length > 0 && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuLabel>Dossiers</DropdownMenuLabel>
                    </>
                  )}
                </>
              )}
              {folders.map(({ folder: f, count }) => (
                <DropdownMenuItem
                  key={f.id}
                  onClick={() => onFolderChange(f.id)}
                >
                  <HugeiconsIcon icon={folderIcon(f)} />
                  <span className="flex-1">{f.name}</span>
                  {count > 0 && (
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {count}
                    </span>
                  )}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onRefresh}
            disabled={refreshing}
            aria-label="Actualiser"
            className="ml-auto text-muted-foreground"
          >
            <HugeiconsIcon
              icon={RefreshIcon}
              className={cn(refreshing && "animate-spin")}
            />
          </Button>
        </div>
        {searchable && (
          <InputGroup className="h-9">
            <InputGroupAddon>
              <HugeiconsIcon icon={Search01Icon} />
            </InputGroupAddon>
            <InputGroupInput
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder={`Rechercher dans ${folder.name.toLowerCase()}`}
            />
          </InputGroup>
        )}
        {!searching && (
          <Tabs
            value={filter}
            onValueChange={(v) => onFilterChange(v as MailFilter)}
          >
            <TabsList className="w-full">
              <TabsTrigger value="all">Tous</TabsTrigger>
              <TabsTrigger value="unread">Non lus</TabsTrigger>
            </TabsList>
          </Tabs>
        )}
        {failures.map((failure) => (
          <p
            key={failure.accountId}
            className="px-1 text-xs text-system-orange-text"
          >
            {emails[failure.accountId] ?? "Un compte"} : {failure.message}
          </p>
        ))}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-2 [scrollbar-width:thin]">
        {status === "loading" ? (
          <MailListItemsSkeleton />
        ) : status === "error" ? (
          <EmptyState
            size="sm"
            illustration="loadFailed"
            className="h-full"
            title="Impossible de charger les e-mails"
            description={error ?? undefined}
            action={
              <Button variant="outline" size="sm" onClick={onRetry}>
                Réessayer
              </Button>
            }
          />
        ) : messages.length === 0 ? (
          <EmptyState
            size="sm"
            illustration={searching ? "noResults" : "emptyFolder"}
            className="h-full"
            title={
              searching
                ? "Aucun résultat"
                : filter === "unread"
                  ? "Tout est lu"
                  : "Dossier vide"
            }
            description={
              searching
                ? "Essayez avec un autre mot-clé ou une adresse e-mail."
                : undefined
            }
          />
        ) : (
          <ul className="flex flex-col gap-0.5">
            {messages.map((message) => (
              <MailItem
                key={`${message.accountId}:${message.id}`}
                message={message}
                outgoing={outgoing}
                account={showAccount ? emails[message.accountId] : undefined}
                active={`${message.accountId}:${message.id}` === activeKey}
                onSelect={onSelect}
              />
            ))}
            {hasMore && (
              <li ref={sentinel} className="flex justify-center py-3">
                {loadingMore && (
                  <HugeiconsIcon
                    icon={Loading03Icon}
                    className="size-4 animate-spin text-muted-foreground"
                  />
                )}
              </li>
            )}
          </ul>
        )}
      </div>
    </div>
  );
}

function MailItem({
  message,
  outgoing,
  account,
  active,
  onSelect,
}: {
  message: ListedMail;
  outgoing: boolean;
  account?: string;
  active: boolean;
  onSelect: (message: ListedMail) => void;
}) {
  const now = useNow();
  const unread = !message.isRead;

  return (
    <li>
      <Button
        variant="ghost"
        onClick={() => onSelect(message)}
        aria-current={active || undefined}
        className={cn(
          "relative h-auto w-full min-w-0 items-start gap-3 overflow-hidden rounded-2xl py-2.5 pr-3 pl-6 text-left font-normal whitespace-normal",
          active && "bg-muted hover:bg-muted dark:bg-muted/60",
        )}
      >
        {unread && (
          <span
            aria-hidden
            className="absolute top-5.5 left-2.5 size-2 rounded-full bg-primary"
          />
        )}
        <span className="mt-0.5 shrink-0">
          <SenderAvatar
            address={outgoing ? (message.to[0] ?? null) : message.from}
            logo={outgoing ? null : message.senderLogo}
          />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex min-w-0 items-center gap-2">
            <span
              className={cn(
                "min-w-0 flex-1 truncate text-sm",
                unread ? "font-semibold" : "font-medium",
              )}
            >
              {message.isDraft && (
                <span className="text-system-red-text">Brouillon · </span>
              )}
              {counterpart(message, outgoing)}
            </span>
            <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
              {listTime(messageDate(message), now)}
            </span>
          </span>
          <span className="flex min-w-0 items-center gap-1.5">
            <span
              className={cn(
                "min-w-0 flex-1 truncate text-[13px]",
                unread ? "font-medium text-foreground" : "text-foreground/90",
              )}
            >
              {message.importance === "high" && (
                <span className="font-semibold text-system-red-text">! </span>
              )}
              {message.subject}
            </span>
            {message.hasAttachments && (
              <HugeiconsIcon
                icon={Attachment01Icon}
                aria-label="Pièce jointe"
                className="size-3.5 text-muted-foreground"
              />
            )}
            {message.flagged && (
              <HugeiconsIcon
                icon={Flag02Icon}
                aria-label="Marqué"
                className="size-3.5 fill-system-orange text-system-orange"
              />
            )}
          </span>
          <span className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {message.preview || "Aucun aperçu disponible"}
          </span>
          {account && (
            <span className="truncate text-[11px] text-muted-foreground/80">
              {account}
            </span>
          )}
        </span>
      </Button>
    </li>
  );
}
