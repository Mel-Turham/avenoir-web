"use client";

import {
  Camera01Icon,
  File02Icon,
  Link01Icon,
  Mic01Icon,
  PencilEdit02Icon,
  PinIcon,
  Search01Icon,
  Tick02Icon,
  TickDouble02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { type ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ConversationAvatar } from "@/features/chat/components/conversation-avatar";
import {
  conversationTitle,
  isReadByAll,
  lastMessage,
  listTime,
  messagePreview,
  type PreviewKind,
  unreadCount,
} from "@/features/chat/lib/chat";
import type { ChatFilter, Conversation } from "@/features/chat/types";
import { useCurrentUserId } from "@/features/users/hooks/use-me";
import { useNow } from "@/hooks/use-now";
import { cn } from "@/lib/utils";
import {
  selectConversations,
  selectMessages,
  useAppStore,
  useGetMember,
} from "@/store/app-store";

const PREVIEW_ICONS: Partial<Record<PreviewKind, typeof Mic01Icon>> = {
  audio: Mic01Icon,
  image: Camera01Icon,
  file: File02Icon,
  link: Link01Icon,
};

const FILTERS: { id: ChatFilter; label: string }[] = [
  { id: "all", label: "Toutes" },
  { id: "direct", label: "Directs" },
  { id: "group", label: "Groupes" },
];

export function ConversationList({
  activeId,
  onSelect,
  onNew,
}: {
  activeId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
}) {
  const conversations = useAppStore(selectConversations);
  const messages = useAppStore(selectMessages);
  const getMember = useGetMember();
  const meId = useCurrentUserId();
  const [filter, setFilter] = useState<ChatFilter>("all");
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const visible = conversations
    .filter(
      (c) =>
        (filter === "all" || c.kind === filter) &&
        (!q || conversationTitle(c, getMember, meId).toLowerCase().includes(q)),
    )
    .map((c) => ({ conversation: c, last: lastMessage(messages, c.id) }))
    .sort((a, b) =>
      (b.last?.sentAt ?? b.conversation.createdAt).localeCompare(
        a.last?.sentAt ?? a.conversation.createdAt,
      ),
    );
  const pinned = visible.filter((v) => v.conversation.pinned);
  const others = visible.filter((v) => !v.conversation.pinned);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-col gap-3 p-3">
        <div className="flex items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <HugeiconsIcon
              icon={Search01Icon}
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher…"
              className="h-9 pl-9"
            />
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={onNew}
            aria-label="Nouvelle discussion"
          >
            <HugeiconsIcon icon={PencilEdit02Icon} />
          </Button>
        </div>
        <Tabs value={filter} onValueChange={(v) => setFilter(v as ChatFilter)}>
          <TabsList className="w-full">
            {FILTERS.map((item) => (
              <TabsTrigger key={item.id} value={item.id}>
                {item.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-2 [scrollbar-width:thin]">
        {pinned.length > 0 && (
          <Section title="Épinglées" icon>
            {pinned.map(({ conversation }) => (
              <ConversationItem
                key={conversation.id}
                conversation={conversation}
                active={conversation.id === activeId}
                onSelect={onSelect}
              />
            ))}
          </Section>
        )}
        {others.length > 0 && (
          <Section title="Messages">
            {others.map(({ conversation }) => (
              <ConversationItem
                key={conversation.id}
                conversation={conversation}
                active={conversation.id === activeId}
                onSelect={onSelect}
              />
            ))}
          </Section>
        )}
      </div>
    </div>
  );
}

function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon?: boolean;
  children: ReactNode;
}) {
  return (
    <section className="mb-2">
      <h2 className="flex items-center justify-between px-3 py-1.5 text-xs font-medium text-muted-foreground">
        {title}
        {icon && <HugeiconsIcon icon={PinIcon} className="size-3.5" />}
      </h2>
      <ul className="flex flex-col gap-0.5">{children}</ul>
    </section>
  );
}

function ConversationItem({
  conversation,
  active,
  onSelect,
}: {
  conversation: Conversation;
  active: boolean;
  onSelect: (id: string) => void;
}) {
  const messages = useAppStore(selectMessages);
  const getMember = useGetMember();
  const meId = useCurrentUserId();
  const now = useNow();
  const last = lastMessage(messages, conversation.id);
  const unread = unreadCount(conversation);
  const namesOf = (ids: string[]) =>
    ids
      .filter((id) => id !== meId)
      .map((id) => getMember(id)?.name.split(" ")[0])
      .filter(Boolean);
  const recording = namesOf(conversation.recordingIds ?? []);
  const typing = namesOf(conversation.typingIds);
  const activity =
    recording.length > 0
      ? `${recording.join(", ")} ${recording.length > 1 ? "enregistrent" : "enregistre"} un audio…`
      : typing.length > 0
        ? `${typing.join(", ")} ${typing.length > 1 ? "écrivent" : "écrit"}…`
        : null;
  const mine = last?.authorId === meId;
  const preview = last ? messagePreview(last) : null;
  const author =
    conversation.kind === "group" && last && !mine
      ? getMember(last.authorId)?.name.split(" ")[0]
      : undefined;

  return (
    <li>
      <Button
        variant="ghost"
        onClick={() => onSelect(conversation.id)}
        aria-current={active || undefined}
        className={cn(
          "h-auto w-full min-w-0 justify-start gap-3 overflow-hidden rounded-2xl px-2.5 py-2.5 text-left font-normal whitespace-normal",
          active && "bg-muted hover:bg-muted dark:bg-muted/60",
        )}
      >
        <ConversationAvatar conversation={conversation} />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex min-w-0 items-center gap-2">
            <span
              className={cn(
                "min-w-0 flex-1 truncate text-sm",
                unread > 0 ? "font-semibold" : "font-medium",
              )}
            >
              {conversationTitle(conversation, getMember, meId)}
            </span>
            {conversation.pinned && (
              <HugeiconsIcon
                icon={PinIcon}
                className="size-3 text-muted-foreground"
              />
            )}
            {last && (
              <span
                className={cn(
                  "shrink-0 text-xs tabular-nums",
                  unread > 0 ? "text-primary" : "text-muted-foreground",
                )}
              >
                {listTime(last.sentAt, now)}
              </span>
            )}
          </span>
          <span className="flex min-w-0 items-center gap-2">
            {activity ? (
              <span className="min-w-0 flex-1 truncate text-xs font-medium text-system-green-text">
                {activity}
              </span>
            ) : (
              <span
                className={cn(
                  "flex min-w-0 flex-1 items-center gap-1 text-xs",
                  unread > 0 ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {(mine || author) && (
                  <span className="shrink-0">
                    {mine ? "Vous :" : `${author} :`}
                  </span>
                )}
                {preview && PREVIEW_ICONS[preview.kind] && (
                  <HugeiconsIcon
                    icon={PREVIEW_ICONS[preview.kind] ?? Mic01Icon}
                    className={cn(
                      "size-3.5 shrink-0",
                      preview.kind === "audio" && unread > 0 && "text-primary",
                    )}
                  />
                )}
                <span className="min-w-0 truncate">
                  {preview ? preview.text : "Nouvelle conversation"}
                </span>
              </span>
            )}
            {unread > 0 ? (
              <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-semibold text-primary-foreground tabular-nums">
                {unread > 99 ? "99+" : unread}
              </span>
            ) : (
              mine &&
              last && (
                <HugeiconsIcon
                  icon={
                    isReadByAll(last, conversation)
                      ? TickDouble02Icon
                      : Tick02Icon
                  }
                  className={cn(
                    "size-4 shrink-0",
                    isReadByAll(last, conversation)
                      ? "text-primary"
                      : "text-muted-foreground",
                  )}
                />
              )
            )}
          </span>
        </span>
      </Button>
    </li>
  );
}
