"use client";

import {
  Cancel01Icon,
  Copy01Icon,
  Download04Icon,
  File01Icon,
  Link01Icon,
  Logout03Icon,
  PencilEdit02Icon,
  UserAdd01Icon,
  UserRemove01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";
import { sileo } from "sileo";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ConversationAvatar } from "@/features/chat/components/conversation-avatar";
import {
  AddMembersDialog,
  ConfirmMemberDialog,
  EditGroupDialog,
  GroupAvatarField,
  useCanManageGroup,
} from "@/features/chat/components/group-settings";
import { ImageTile } from "@/features/chat/components/message-attachments";
import { useChatActions } from "@/features/chat/hooks/use-chat-actions";
import {
  conversationTitle,
  formatFileSize,
  messagesOf,
  otherMember,
} from "@/features/chat/lib/chat";
import { downloadAttachment } from "@/features/chat/lib/download";
import { usePresence } from "@/features/chat/lib/presence-store";
import type { AttachmentKind, Conversation } from "@/features/chat/types";
import { MemberAvatar } from "@/features/team/components/member-avatar";
import type { Member } from "@/features/team/types";
import { useCurrentUserId } from "@/features/users/hooks/use-me";
import { cn } from "@/lib/utils";
import {
  selectMessages,
  useAppActions,
  useAppStore,
  useGetMember,
} from "@/store/app-store";

type MediaTab = Extract<AttachmentKind, "image" | "link" | "file">;

const MEDIA_TABS: { id: MediaTab; label: string }[] = [
  { id: "image", label: "Médias" },
  { id: "link", label: "Liens" },
  { id: "file", label: "Fichiers" },
];

export function ConversationDetails({
  conversation,
  onClose,
}: {
  conversation: Conversation;
  onClose: () => void;
}) {
  const { openDetail } = useAppActions();
  const messages = useAppStore(selectMessages);
  const getMember = useGetMember();
  const meId = useCurrentUserId();
  const [tab, setTab] = useState<MediaTab>("image");
  const canManage = useCanManageGroup(conversation);
  const { removeGroupMember } = useChatActions();
  const [editOpen, setEditOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [removing, setRemoving] = useState<Member | null>(null);
  const title = conversationTitle(conversation, getMember, meId);
  const other =
    conversation.kind === "direct"
      ? otherMember(conversation, getMember, meId)
      : undefined;
  const attachments = messagesOf(messages, conversation.id)
    .flatMap((m) => m.attachments)
    .reverse();
  const shown = attachments.filter((a) => a.kind === tab);
  const members = conversation.memberIds
    .map((id) => getMember(id))
    .filter((m) => m !== undefined);

  async function copyLink() {
    const link = `${window.location.origin}/chat/${conversation.id}`;
    try {
      await navigator.clipboard.writeText(link);
      sileo.success({ title: "Lien copié", description: title });
    } catch {
      sileo.error({
        title: "Impossible de copier le lien",
        description: "Autorisez l'accès au presse-papiers puis réessayez.",
      });
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex items-center justify-between gap-2 border-b px-4 py-3">
        <h2 className="text-sm font-semibold">
          {conversation.kind === "group" ? "Détails du groupe" : "Détails"}
        </h2>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onClose}
          aria-label="Fermer les détails"
        >
          <HugeiconsIcon icon={Cancel01Icon} />
        </Button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:thin]">
        <div className="flex flex-col items-center gap-2 border-b px-4 py-6 text-center">
          {canManage ? (
            <GroupAvatarField conversation={conversation} />
          ) : (
            <ConversationAvatar conversation={conversation} size="xl" />
          )}
          <p className="mt-1 text-base font-semibold tracking-tight">{title}</p>
          <p className="text-xs text-muted-foreground">
            {conversation.kind === "group"
              ? `Groupe · ${members.length} membres`
              : other?.role}
          </p>
          {canManage && (
            <Button
              variant="outline"
              size="sm"
              className="mt-2"
              onClick={() => setEditOpen(true)}
            >
              <HugeiconsIcon icon={PencilEdit02Icon} />
              Modifier le groupe
            </Button>
          )}
        </div>

        <dl className="flex flex-col divide-y border-b text-sm">
          {conversation.kind === "group" &&
            !conversation.description &&
            canManage && (
              <div className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => setEditOpen(true)}
                  className="text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
                >
                  Ajouter une description
                </button>
              </div>
            )}
          {conversation.description && (
            <div className="grid gap-1 px-4 py-3">
              <dt className="text-xs font-medium text-muted-foreground">
                Description
              </dt>
              <dd className="leading-relaxed whitespace-pre-line">
                {conversation.description}
              </dd>
            </div>
          )}
          {other && (
            <div className="grid gap-1 px-4 py-3">
              <dt className="text-xs font-medium text-muted-foreground">
                Email
              </dt>
              <dd className="truncate">{other.email}</dd>
            </div>
          )}
          {conversation.kind === "group" && (
            <div className="flex items-center justify-between gap-3 px-4 py-2.5">
              <dt className="text-xs font-medium text-muted-foreground">
                Lien du groupe
              </dt>
              <dd>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={copyLink}
                  className="-mr-2 text-primary"
                >
                  <HugeiconsIcon icon={Copy01Icon} />
                  Copier
                </Button>
              </dd>
            </div>
          )}
        </dl>

        {conversation.kind === "group" && (
          <section className="border-b px-2 py-3">
            <div className="flex items-center justify-between gap-2 px-2 pb-1.5">
              <h3 className="text-xs font-medium text-muted-foreground">
                Membres · {members.length}
              </h3>
              {canManage && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="-mr-1 h-7 text-primary"
                  onClick={() => setAddOpen(true)}
                >
                  <HugeiconsIcon icon={UserAdd01Icon} />
                  Ajouter
                </Button>
              )}
            </div>
            <ul className="flex flex-col">
              {members.map((member) => (
                <li key={member.id} className="group/member flex items-center">
                  <Button
                    variant="ghost"
                    onClick={() =>
                      openDetail({ type: "member", id: member.id })
                    }
                    className="h-auto min-w-0 flex-1 justify-start gap-3 rounded-xl px-2 py-1.5 text-left font-normal"
                  >
                    <span className="relative shrink-0">
                      <MemberAvatar member={member} />
                      <MemberOnlineDot userId={member.id} />
                    </span>
                    <span className="grid min-w-0 flex-1">
                      <span className="truncate text-sm font-medium">
                        {member.id === meId ? "Vous" : member.name}
                      </span>
                      <span className="truncate text-xs text-muted-foreground">
                        {member.role}
                      </span>
                    </span>
                    {member.id === conversation.createdById && (
                      <span className="shrink-0 rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                        Créateur
                      </span>
                    )}
                  </Button>
                  {canManage &&
                    member.id !== meId &&
                    member.id !== conversation.createdById && (
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Retirer ${member.name} du groupe`}
                        onClick={() => setRemoving(member)}
                        className="ml-1 shrink-0 text-muted-foreground hover:bg-destructive/10 hover:text-destructive sm:opacity-0 sm:group-hover/member:opacity-100 sm:focus-visible:opacity-100"
                      >
                        <HugeiconsIcon icon={UserRemove01Icon} />
                      </Button>
                    )}
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="flex flex-col gap-3 p-4">
          <Tabs value={tab} onValueChange={(v) => setTab(v as MediaTab)}>
            <TabsList className="w-full">
              {MEDIA_TABS.map((item) => (
                <TabsTrigger key={item.id} value={item.id}>
                  {item.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          {shown.length === 0 ? (
            <p className="rounded-2xl border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
              {tab === "image"
                ? "Aucun média partagé."
                : tab === "link"
                  ? "Aucun lien partagé."
                  : "Aucun fichier partagé."}
            </p>
          ) : tab === "image" ? (
            <div className="grid grid-cols-3 gap-1.5">
              {shown.map((attachment) => (
                <ImageTile
                  key={attachment.id}
                  attachment={attachment}
                  onDownload={() => downloadAttachment(attachment)}
                  className="aspect-square rounded-xl"
                />
              ))}
            </div>
          ) : (
            <ul className="flex flex-col gap-1.5">
              {shown.map((attachment) => (
                <li
                  key={attachment.id}
                  className="flex items-center gap-3 rounded-xl bg-muted/50 p-2"
                >
                  <span
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-lg",
                      tab === "link"
                        ? "bg-system-blue/12 text-system-blue-text"
                        : "bg-system-red/12 text-system-red-text",
                    )}
                  >
                    <HugeiconsIcon
                      icon={tab === "link" ? Link01Icon : File01Icon}
                      className="size-4"
                    />
                  </span>
                  <span className="grid min-w-0 flex-1">
                    <span className="truncate text-sm font-medium">
                      {attachment.name}
                    </span>
                    {tab === "file" && (
                      <span className="text-xs text-muted-foreground">
                        {formatFileSize(attachment.size)}
                      </span>
                    )}
                  </span>
                  {tab === "file" && attachment.url && (
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Télécharger ${attachment.name}`}
                      className="text-muted-foreground"
                      onClick={() => downloadAttachment(attachment)}
                    >
                      <HugeiconsIcon icon={Download04Icon} />
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        {conversation.kind === "group" && (
          <div className="border-t p-4">
            <Button
              variant="ghost"
              className="w-full justify-center text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={() => setLeaveOpen(true)}
            >
              <HugeiconsIcon icon={Logout03Icon} />
              Quitter le groupe
            </Button>
          </div>
        )}
      </div>

      {conversation.kind === "group" && (
        <>
          {canManage && (
            <>
              <EditGroupDialog
                conversation={conversation}
                open={editOpen}
                onOpenChange={setEditOpen}
              />
              <AddMembersDialog
                conversation={conversation}
                open={addOpen}
                onOpenChange={setAddOpen}
              />
            </>
          )}
          <ConfirmMemberDialog
            open={leaveOpen}
            onOpenChange={setLeaveOpen}
            title="Quitter le groupe ?"
            description={`Vous ne recevrez plus les messages de ${title}. Un membre pourra vous ajouter à nouveau.`}
            action="Quitter"
            onConfirm={() => removeGroupMember(conversation.id, meId)}
          />
          <ConfirmMemberDialog
            open={removing !== null}
            onOpenChange={(open) => {
              if (!open) setRemoving(null);
            }}
            title={`Retirer ${removing?.name ?? "ce membre"} ?`}
            description="Cette personne ne verra plus les nouveaux messages du groupe."
            action="Retirer"
            onConfirm={() =>
              removing
                ? removeGroupMember(conversation.id, removing.id)
                : Promise.resolve()
            }
          />
        </>
      )}
    </div>
  );
}

function MemberOnlineDot({ userId }: { userId: string }) {
  const { online } = usePresence(userId);
  if (!online) return null;
  return (
    <span
      role="img"
      aria-label="En ligne"
      className="absolute right-[14.6%] bottom-[14.6%] size-2.5 translate-x-1/2 translate-y-1/2 rounded-full bg-system-green ring-2 ring-card"
    />
  );
}
