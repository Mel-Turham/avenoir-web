"use client";

import {
  Cancel01Icon,
  Copy01Icon,
  File01Icon,
  Link01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";
import { sileo } from "sileo";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ConversationAvatar } from "@/features/chat/components/conversation-avatar";
import { ImageTile } from "@/features/chat/components/message-attachments";
import {
  conversationTitle,
  formatFileSize,
  messagesOf,
  otherMember,
} from "@/features/chat/lib/chat";
import type { AttachmentKind, Conversation } from "@/features/chat/types";
import { MemberAvatar, STATUS_DOT } from "@/features/team/components/member-avatar";
import { CURRENT_USER_ID } from "@/features/team/mock";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";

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
  const { messages, getMember, openDetail } = useAppStore();
  const [tab, setTab] = useState<MediaTab>("image");
  const title = conversationTitle(conversation, getMember);
  const other =
    conversation.kind === "direct"
      ? otherMember(conversation, getMember)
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
          <ConversationAvatar conversation={conversation} size="xl" />
          <p className="mt-1 text-base font-semibold tracking-tight">{title}</p>
          <p className="text-xs text-muted-foreground">
            {conversation.kind === "group"
              ? `Groupe · ${members.length} membres`
              : other?.role}
          </p>
        </div>

        <dl className="flex flex-col divide-y border-b text-sm">
          {conversation.description && (
            <div className="grid gap-1 px-4 py-3">
              <dt className="text-xs font-medium text-muted-foreground">
                Description
              </dt>
              <dd className="leading-relaxed">{conversation.description}</dd>
            </div>
          )}
          {other && (
            <div className="grid gap-1 px-4 py-3">
              <dt className="text-xs font-medium text-muted-foreground">Email</dt>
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
            <h3 className="px-2 pb-1.5 text-xs font-medium text-muted-foreground">
              Membres · {members.length}
            </h3>
            <ul className="flex flex-col">
              {members.map((member) => (
                <li key={member.id}>
                  <Button
                    variant="ghost"
                    onClick={() => openDetail({ type: "member", id: member.id })}
                    className="h-auto w-full justify-start gap-3 rounded-xl px-2 py-1.5 text-left font-normal"
                  >
                    <span className="relative shrink-0">
                      <MemberAvatar member={member} />
                      <span
                        className={cn(
                          "absolute right-[14.6%] bottom-[14.6%] size-2.5 translate-x-1/2 translate-y-1/2 rounded-full ring-2 ring-card",
                          STATUS_DOT[member.status],
                        )}
                      />
                    </span>
                    <span className="grid min-w-0 flex-1">
                      <span className="truncate text-sm font-medium">
                        {member.id === CURRENT_USER_ID ? "Vous" : member.name}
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
                  <span className="grid min-w-0">
                    <span className="truncate text-sm font-medium">
                      {attachment.name}
                    </span>
                    {tab === "file" && (
                      <span className="text-xs text-muted-foreground">
                        {formatFileSize(attachment.size)}
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
