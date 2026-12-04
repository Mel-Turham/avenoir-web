"use client";

import {
  Archive02Icon,
  ArrowLeft01Icon,
  ArrowLeft02Icon,
  ArrowRight01Icon,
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
  ArrowTurnForwardIcon,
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
import { UserAvatar } from "@/components/user-avatar";
import { ApiError } from "@/core/api/api-error";
import { MailAttachments } from "@/features/mail/components/mail-attachments";
import { MailBody } from "@/features/mail/components/mail-body";
import {
  accountAddress,
  addressLabel,
  draftFrom,
  folderIcon,
  fullDate,
  messageDate,
} from "@/features/mail/lib/mail";
import { useMailAccountList } from "@/features/mail/hooks/use-mail-accounts";
import {
  useDeleteMessage,
  useMailFolders,
  useMailMessage,
  useUpdateMessage,
} from "@/features/mail/hooks/use-mail-messages";
import { useMailStore } from "@/features/mail/store/mail-store";
import type {
  MailAddress,
  ListedMail,
  UpdateMessageInput,
} from "@/features/mail/types";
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
  const detail = useMailMessage(message, showImages);
  const blocked = useMailMessage(message, false);
  const full = detail.data ?? (showImages ? blocked.data : undefined);
  const folder = folders.find((f) => f.id === message.folderId);
  const inTrash = folder?.role === "deleted";
  const account = owner ? accountAddress(owner) : { name: null, email: "" };
  const recipients = [...message.to, ...(full?.cc ?? [])];
  const toMe =
    recipients.length === 1 &&
    recipients[0]?.email.toLowerCase() === account.email.toLowerCase();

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

  function reply(mode: "reply" | "replyAll" | "forward") {
    if (full) openCompose(draftFrom(full, mode, account));
  }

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
          <h1 className="text-xl font-semibold tracking-tight text-balance md:text-2xl">
            {message.subject}
          </h1>

          <header className="flex items-start gap-3">
            <UserAvatar
              seed={message.from?.email ?? message.id}
              name={addressLabel(message.from)}
              size="lg"
            />
            <div className="grid min-w-0 flex-1 gap-0.5">
              <div className="flex min-w-0 flex-wrap items-baseline gap-x-2">
                <span className="truncate text-sm font-semibold">
                  {addressLabel(message.from)}
                </span>
                {message.from?.name && (
                  <span className="truncate text-xs text-muted-foreground">
                    {message.from.email}
                  </span>
                )}
              </div>
              <span className="truncate text-xs text-muted-foreground">
                {toMe ? "À moi" : <Recipients label="À" list={message.to} />}
                {full && full.cc.length > 0 && (
                  <>
                    {" · "}
                    <Recipients label="Cc" list={full.cc} />
                  </>
                )}
              </span>
              <time
                dateTime={messageDate(message) ?? undefined}
                className="text-xs text-muted-foreground"
              >
                {fullDate(messageDate(message))}
              </time>
            </div>
            <div className="flex shrink-0 items-center gap-0.5">
              <ToolbarButton
                icon={Flag02Icon}
                label={message.flagged ? "Retirer l’indicateur" : "Marquer"}
                onClick={() => update({ flagged: !message.flagged })}
                iconClassName={cn(
                  message.flagged && "fill-system-orange text-system-orange",
                )}
              />
              <ToolbarButton
                icon={MailReply01Icon}
                label="Répondre"
                onClick={() => reply("reply")}
                disabled={!full}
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
                  <DropdownMenuItem
                    disabled={!full}
                    onClick={() => reply("replyAll")}
                  >
                    <HugeiconsIcon icon={MailReplyAll01Icon} />
                    Répondre à tous
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    disabled={!full}
                    onClick={() => reply("forward")}
                  >
                    <HugeiconsIcon icon={ArrowTurnForwardIcon} />
                    Transférer
                  </DropdownMenuItem>
                  {message.webLink && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() =>
                          window.open(
                            message.webLink ?? undefined,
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

          {full ? (
            <>
              {full.body.remoteImagesBlocked && (
                <div className="flex items-center gap-3 rounded-2xl bg-muted px-3.5 py-2.5 text-xs text-muted-foreground">
                  <HugeiconsIcon
                    icon={Image01Icon}
                    className="size-4 shrink-0"
                  />
                  <span className="flex-1">
                    Les images distantes ont été bloquées pour protéger votre
                    vie privée.
                  </span>
                  <Button
                    variant="link"
                    size="xs"
                    className="h-auto px-0"
                    loading={showImages && detail.isPending}
                    onClick={() => setShowImages(true)}
                  >
                    Afficher
                  </Button>
                </div>
              )}
              <MailBody html={full.body.html} title={message.subject} />
              {full.attachments.length > 0 && (
                <MailAttachments message={full} />
              )}
            </>
          ) : blocked.isError ? (
            <div className="flex flex-col items-start gap-3 rounded-2xl bg-muted px-4 py-3 text-sm text-muted-foreground">
              {ApiError.from(blocked.error).message}
              <Button
                variant="outline"
                size="sm"
                loading={blocked.isRefetching}
                onClick={() => blocked.refetch()}
              >
                Réessayer
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5" aria-busy>
              <Skeleton className="h-4 w-11/12" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          )}

          <div className="flex flex-wrap gap-2 border-t pt-6">
            <Button
              variant="outline"
              disabled={!full}
              onClick={() => reply("reply")}
            >
              <HugeiconsIcon icon={MailReply01Icon} />
              Répondre
            </Button>
            {recipients.length > 1 && (
              <Button
                variant="outline"
                disabled={!full}
                onClick={() => reply("replyAll")}
              >
                <HugeiconsIcon icon={MailReplyAll01Icon} />
                Répondre à tous
              </Button>
            )}
            <Button
              variant="outline"
              disabled={!full}
              onClick={() => reply("forward")}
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
