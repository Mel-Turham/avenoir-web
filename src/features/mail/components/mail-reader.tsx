"use client";

import {
  Archive02Icon,
  ArrowLeft01Icon,
  ArrowLeft02Icon,
  ArrowRight01Icon,
  ArrowTurnForwardIcon,
  Delete02Icon,
  Flag02Icon,
  Folder01Icon,
  Image01Icon,
  LinkSquare02Icon,
  Mail01Icon,
  MailBlockIcon,
  MailOpen01Icon,
  MailReply01Icon,
  MailReplyAll01Icon,
  MoreHorizontalIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { useState } from "react";
import { sileo } from "sileo";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ApiError } from "@/core/api/api-error";
import { MailAttachments } from "@/features/mail/components/mail-attachments";
import { MailBody } from "@/features/mail/components/mail-body";
import { SenderAvatar } from "@/features/mail/components/sender-avatar";
import { useMailAccountList } from "@/features/mail/hooks/use-mail-accounts";
import {
  useDeleteMessage,
  useMailFolders,
  useMailMessage,
  useMailThread,
  useUpdateMessage,
} from "@/features/mail/hooks/use-mail-messages";
import {
  accountAddress,
  addressLabel,
  draftFrom,
  folderIcon,
  fullDate,
  listTime,
  messageDate,
} from "@/features/mail/lib/mail";
import { useMailStore } from "@/features/mail/store/mail-store";
import type {
  ListedMail,
  MailAddress,
  StoredMail,
  UpdateMessageInput,
} from "@/features/mail/types";
import { useNow } from "@/hooks/use-now";
import { cn } from "@/lib/utils";

export function MailReader({
  message,
  position,
  total,
  onBack,
  onPrev,
  onNext,
}: {
  message: ListedMail;
  position: number;
  total: number;
  onBack: () => void;
  onPrev?: () => void;
  onNext?: () => void;
}) {
  const owner = useMailAccountList().find((a) => a.id === message.accountId);
  const { folders } = useMailFolders(message.accountId);
  const openCompose = useMailStore((s) => s.openCompose);
  const updateMessage = useUpdateMessage();
  const deleteMessage = useDeleteMessage();
  const [showImages, setShowImages] = useState(false);
  const [toggled, setToggled] = useState<Set<string>>(() => new Set());
  const thread = useMailThread(message, showImages);
  const plainThread = useMailThread(message, false);
  const single = plainThread.isError;
  const detail = useMailMessage(message, showImages, single);
  const plainDetail = useMailMessage(message, false, single);
  const fromThread = thread.data ?? (showImages ? plainThread.data : undefined);
  const fromDetail = detail.data ?? (showImages ? plainDetail.data : undefined);
  const items = single ? (fromDetail ? [fromDetail] : undefined) : fromThread;
  const failure = single && plainDetail.isError ? plainDetail : null;
  const loadingImages =
    showImages && (single ? detail.isPending : thread.isPending);
  const latest = items?.at(-1);
  const imagesBlocked = items?.some((m) => m.body.remoteImagesBlocked);
  const folder = folders.find((f) => f.id === message.folderId);
  const inTrash = folder?.role === "deleted";
  const account = owner ? accountAddress(owner) : { name: null, email: "" };

  const failed = (title: string) => (error: unknown) =>
    sileo.error({ title, description: ApiError.from(error).message });

  function update(input: UpdateMessageInput) {
    updateMessage.mutate(
      { accountId: message.accountId, messageId: message.id, input },
      { onError: failed("Action impossible") },
    );
  }

  function moveTo(folderId: string, label: string) {
    onBack();
    updateMessage.mutate(
      {
        accountId: message.accountId,
        messageId: message.id,
        input: { folderId },
      },
      {
        onSuccess: () => sileo.success({ title: label }),
        onError: failed("Déplacement impossible"),
      },
    );
  }

  function trash() {
    onBack();
    deleteMessage.mutate(
      {
        accountId: message.accountId,
        messageId: message.id,
        permanent: inTrash,
      },
      {
        onSuccess: () =>
          sileo.success({
            title: inTrash
              ? "E-mail supprimé définitivement"
              : "Déplacé dans la corbeille",
          }),
        onError: failed("Suppression impossible"),
      },
    );
  }

  function reply(mode: ReplyMode, source: StoredMail | undefined) {
    if (source) openCompose(draftFrom(source, mode, account));
  }

  function toggle(id: string) {
    setToggled((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const latestRecipients = latest ? [...latest.to, ...latest.cc] : [];

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center gap-1 border-b px-2 py-2 md:px-3">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onBack}
          aria-label="Retour à la liste"
          className="md:hidden"
        >
          <HugeiconsIcon icon={ArrowLeft02Icon} />
        </Button>
        <ToolbarButton
          icon={Archive02Icon}
          label="Archiver"
          onClick={() => moveTo("archive", "E-mail archivé")}
          hidden={folder?.role === "archive"}
        />
        <ToolbarButton
          icon={MailBlockIcon}
          label="Courrier indésirable"
          onClick={() => moveTo("junkemail", "Déplacé dans les indésirables")}
          hidden={folder?.role === "junk"}
        />
        <ToolbarButton
          icon={Delete02Icon}
          label={inTrash ? "Supprimer définitivement" : "Supprimer"}
          onClick={trash}
        />
        <Separator orientation="vertical" className="mx-1 h-5 self-center" />
        <ToolbarButton
          icon={message.isRead ? Mail01Icon : MailOpen01Icon}
          label={message.isRead ? "Marquer comme non lu" : "Marquer comme lu"}
          onClick={() => update({ isRead: !message.isRead })}
        />
        <ToolbarButton
          icon={Flag02Icon}
          label={message.flagged ? "Retirer l’indicateur" : "Marquer"}
          onClick={() => update({ flagged: !message.flagged })}
          iconClassName={cn(
            message.flagged && "fill-system-orange text-system-orange",
          )}
        />
        <DropdownMenu>
          <Tooltip>
            <TooltipTrigger
              render={
                <DropdownMenuTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Déplacer"
                      className="text-muted-foreground"
                    />
                  }
                />
              }
            >
              <HugeiconsIcon icon={Folder01Icon} />
            </TooltipTrigger>
            <TooltipContent>Déplacer</TooltipContent>
          </Tooltip>
          <DropdownMenuContent align="start" className="w-56">
            {folders
              .filter((f) => f.id !== message.folderId && f.role !== "drafts")
              .map((f) => (
                <DropdownMenuItem
                  key={f.id}
                  onClick={() => moveTo(f.id, `Déplacé dans « ${f.name} »`)}
                >
                  <HugeiconsIcon icon={folderIcon(f)} />
                  {f.name}
                </DropdownMenuItem>
              ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="ml-auto flex items-center gap-1">
          <span className="hidden px-1 text-xs text-muted-foreground tabular-nums sm:inline">
            {position} sur {total}
          </span>
          <ToolbarButton
            icon={ArrowLeft01Icon}
            label="Précédent"
            onClick={onPrev}
            disabled={!onPrev}
          />
          <ToolbarButton
            icon={ArrowRight01Icon}
            label="Suivant"
            onClick={onNext}
            disabled={!onNext}
          />
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:thin]">
        <article className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-6 md:px-8">
          <div className="flex flex-col gap-1">
            <h1 className="text-xl font-semibold tracking-tight text-balance md:text-2xl">
              {message.subject}
            </h1>
            {items && items.length > 1 && (
              <span className="text-xs text-muted-foreground">
                {items.length} messages
              </span>
            )}
          </div>

          {imagesBlocked && (
            <div className="flex items-center gap-3 rounded-2xl bg-muted px-3.5 py-2.5 text-xs text-muted-foreground">
              <HugeiconsIcon icon={Image01Icon} className="size-4 shrink-0" />
              <span className="flex-1">
                Les images distantes ont été bloquées pour protéger votre vie
                privée.
              </span>
              <Button
                variant="link"
                size="xs"
                className="h-auto px-0"
                loading={loadingImages}
                onClick={() => setShowImages(true)}
              >
                Afficher
              </Button>
            </div>
          )}

          {items ? (
            <div className="flex flex-col divide-y">
              {items.map((mail) => {
                const pinned = mail.id === latest?.id || mail.id === message.id;
                return (
                  <ThreadMessage
                    key={mail.id}
                    mail={mail}
                    account={account}
                    expanded={pinned !== toggled.has(mail.id)}
                    collapsible={items.length > 1}
                    onToggle={() => toggle(mail.id)}
                    onReply={(mode) => reply(mode, mail)}
                  />
                );
              })}
            </div>
          ) : failure ? (
            <div className="flex flex-col items-start gap-3 rounded-2xl bg-muted px-4 py-3 text-sm text-muted-foreground">
              {ApiError.from(failure.error).message}
              <Button
                variant="outline"
                size="sm"
                loading={failure.isRefetching}
                onClick={() => failure.refetch()}
              >
                Réessayer
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-4" aria-busy>
              <div className="flex items-center gap-3">
                <Skeleton className="size-10 rounded-full" />
                <div className="flex flex-col gap-1.5">
                  <Skeleton className="h-3.5 w-40" />
                  <Skeleton className="h-3 w-28" />
                </div>
              </div>
              <div className="flex flex-col gap-2.5">
                <Skeleton className="h-4 w-11/12" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-2 border-t pt-6">
            <Button
              variant="outline"
              disabled={!latest}
              onClick={() => reply("reply", latest)}
            >
              <HugeiconsIcon icon={MailReply01Icon} />
              Répondre
            </Button>
            {latestRecipients.length > 1 && (
              <Button
                variant="outline"
                disabled={!latest}
                onClick={() => reply("replyAll", latest)}
              >
                <HugeiconsIcon icon={MailReplyAll01Icon} />
                Répondre à tous
              </Button>
            )}
            <Button
              variant="outline"
              disabled={!latest}
              onClick={() => reply("forward", latest)}
            >
              <HugeiconsIcon icon={ArrowTurnForwardIcon} />
              Transférer
            </Button>
          </div>
        </article>
      </div>
    </div>
  );
}

type ReplyMode = "reply" | "replyAll" | "forward";

function ThreadMessage({
  mail,
  account,
  expanded,
  collapsible,
  onToggle,
  onReply,
}: {
  mail: StoredMail;
  account: MailAddress;
  expanded: boolean;
  collapsible: boolean;
  onToggle: () => void;
  onReply: (mode: ReplyMode) => void;
}) {
  const now = useNow();
  const recipients = [...mail.to, ...mail.cc];
  const toMe =
    recipients.length === 1 &&
    recipients[0]?.email.toLowerCase() === account.email.toLowerCase();

  if (!expanded) {
    return (
      <Button
        variant="ghost"
        onClick={onToggle}
        className="h-auto w-full min-w-0 items-center justify-start gap-3 rounded-xl px-2 py-3 text-left font-normal"
      >
        <SenderAvatar address={mail.from} logo={mail.senderLogo} />
        <span className="grid min-w-0 flex-1 gap-0.5">
          <span className="truncate text-sm font-medium">
            {addressLabel(mail.from)}
          </span>
          <span className="truncate text-xs text-muted-foreground">
            {mail.preview || "Aucun aperçu disponible"}
          </span>
        </span>
        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
          {listTime(messageDate(mail), now)}
        </span>
      </Button>
    );
  }

  const identity = (
    <>
      <SenderAvatar address={mail.from} logo={mail.senderLogo} size="lg" />
      <span className="grid min-w-0 flex-1 gap-0.5 text-left">
        <span className="flex min-w-0 flex-wrap items-baseline gap-x-2">
          <span className="truncate text-sm font-semibold">
            {addressLabel(mail.from)}
          </span>
          {mail.from?.name && (
            <span className="truncate text-xs font-normal text-muted-foreground">
              {mail.from.email}
            </span>
          )}
        </span>
        <span className="truncate text-xs font-normal text-muted-foreground">
          {toMe ? "À moi" : <Recipients label="À" list={mail.to} />}
          {mail.cc.length > 0 && (
            <>
              {" · "}
              <Recipients label="Cc" list={mail.cc} />
            </>
          )}
        </span>
        <time
          dateTime={messageDate(mail) ?? undefined}
          className="text-xs font-normal text-muted-foreground"
        >
          {fullDate(messageDate(mail))}
        </time>
      </span>
    </>
  );

  return (
    <section className="flex flex-col gap-5 py-5 first:pt-0 last:pb-0">
      <header className="flex items-start gap-3">
        {collapsible ? (
          <Button
            variant="ghost"
            onClick={onToggle}
            aria-expanded
            className="-mx-2 -my-1.5 h-auto min-w-0 flex-1 items-start justify-start gap-3 rounded-xl px-2 py-1.5 whitespace-normal"
          >
            {identity}
          </Button>
        ) : (
          <div className="flex min-w-0 flex-1 items-start gap-3">
            {identity}
          </div>
        )}
        <div className="flex shrink-0 items-center gap-0.5">
          <ToolbarButton
            icon={MailReply01Icon}
            label="Répondre"
            onClick={() => onReply("reply")}
          />
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Plus d’actions"
                  className="text-muted-foreground"
                />
              }
            >
              <HugeiconsIcon icon={MoreHorizontalIcon} />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem onClick={() => onReply("replyAll")}>
                <HugeiconsIcon icon={MailReplyAll01Icon} />
                Répondre à tous
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onReply("forward")}>
                <HugeiconsIcon icon={ArrowTurnForwardIcon} />
                Transférer
              </DropdownMenuItem>
              {mail.webLink && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() =>
                      window.open(
                        mail.webLink ?? undefined,
                        "_blank",
                        "noopener,noreferrer",
                      )
                    }
                  >
                    <HugeiconsIcon icon={LinkSquare02Icon} />
                    Ouvrir dans Outlook
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
      <MailBody html={mail.body.html} title={mail.subject} />
      {mail.attachments.length > 0 && <MailAttachments message={mail} />}
    </section>
  );
}

function Recipients({ label, list }: { label: string; list: MailAddress[] }) {
  return (
    <>
      {label} : {list.map(addressLabel).join(", ")}
    </>
  );
}

function ToolbarButton({
  icon,
  label,
  onClick,
  disabled,
  hidden,
  iconClassName,
}: {
  icon: IconSvgElement;
  label: string;
  onClick?: () => void;
  disabled?: boolean;
  hidden?: boolean;
  iconClassName?: string;
}) {
  if (hidden) return null;
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onClick}
            disabled={disabled}
            aria-label={label}
            className="text-muted-foreground"
          />
        }
      >
        <HugeiconsIcon icon={icon} className={iconClassName} />
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
