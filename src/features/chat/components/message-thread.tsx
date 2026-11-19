"use client";

import {
  ArrowDown01Icon,
  ArrowLeft01Icon,
  Copy01Icon,
  Delete02Icon,
  InformationCircleIcon,
  PinIcon,
  PinOffIcon,
  Tick02Icon,
  TickDouble02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { sileo } from "sileo";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ConversationAvatar } from "@/features/chat/components/conversation-avatar";
import {
  DocumentCard,
  ImageGrid,
  LinkPreviewCard,
  VoiceNote,
} from "@/features/chat/components/message-attachments";
import { MessageComposer } from "@/features/chat/components/message-composer";
import {
  conversationTitle,
  dayLabel,
  groupMessages,
  isReadByAll,
  type MessageBlock,
  type MessagePart,
  messagesOf,
  otherMember,
  extractUrls,
  splitLinks,
  splitMessage,
} from "@/features/chat/lib/chat";
import { useLinkPreview } from "@/features/chat/lib/use-link-preview";
import type {
  Conversation,
  LinkPreview,
  Message,
} from "@/features/chat/types";
import {
  MemberAvatar,
  STATUS_LABELS,
} from "@/features/team/components/member-avatar";
import { CURRENT_USER_ID } from "@/features/team/mock";
import type { Member } from "@/features/team/types";
import { useNow } from "@/hooks/use-now";
import { COLORS } from "@/lib/colors";
import { fmt } from "@/lib/date";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";

const MINE_BG = "bg-primary text-primary-foreground";
const MINE_FILL = "text-primary";
const OTHER_BG = "bg-card";
const OTHER_FILL = "text-card";
const NEAR_BOTTOM = 160;

export function MessageThread({
  conversation,
  detailsOpen,
  onBack,
  onToggleDetails,
}: {
  conversation: Conversation;
  detailsOpen: boolean;
  onBack: () => void;
  onToggleDetails: () => void;
}) {
  const { messages, getMember, markConversationRead, togglePinConversation } =
    useAppStore();
  const now = useNow();
  const scrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const stickRef = useRef(true);
  const [awayFromBottom, setAwayFromBottom] = useState(false);
  const thread = messagesOf(messages, conversation.id);
  const days = groupMessages(thread);
  const title = conversationTitle(conversation, getMember);
  const typing = conversation.typingIds
    .map((id) => getMember(id)?.name.split(" ")[0])
    .filter(Boolean);
  const other = otherMember(conversation, getMember);
  const subtitle =
    typing.length > 0
      ? `${typing.join(", ")} écrit…`
      : conversation.kind === "group"
        ? conversation.memberIds
            .map((id) =>
              id === CURRENT_USER_ID ? "Vous" : getMember(id)?.name.split(" ")[0],
            )
            .filter(Boolean)
            .join(", ")
        : other
          ? STATUS_LABELS[other.status]
          : "";

  const scrollToBottom = (behavior: ScrollBehavior = "auto") => {
    const scroller = scrollRef.current;
    if (scroller) scroller.scrollTo({ top: scroller.scrollHeight, behavior });
  };

  const lastId = thread.at(-1)?.id;
  const lastMine = thread.at(-1)?.authorId === CURRENT_USER_ID;

  useLayoutEffect(() => {
    const scroller = scrollRef.current;
    if (!scroller || !lastId) return;
    if (stickRef.current || lastMine) {
      scroller.scrollTop = scroller.scrollHeight;
      stickRef.current = true;
    }
  }, [lastId, lastMine]);

  useEffect(() => {
    const scroller = scrollRef.current;
    const content = contentRef.current;
    if (!scroller || !content) return;
    const observer = new ResizeObserver(() => {
      if (stickRef.current) scroller.scrollTop = scroller.scrollHeight;
    });
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    markConversationRead(conversation.id);
  }, [conversation.id, markConversationRead]);

  function onScroll() {
    const scroller = scrollRef.current;
    if (!scroller) return;
    const distance =
      scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight;
    stickRef.current = distance < 24;
    setAwayFromBottom(distance > NEAR_BOTTOM * 2);
  }

  return (
    <section className="flex min-h-0 min-w-0 flex-1 flex-col">
      <header className="flex items-center gap-1 border-b bg-card px-2 py-2 md:gap-2 md:px-3">
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={onBack}
          aria-label="Retour aux conversations"
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} />
        </Button>
        <Button
          variant="ghost"
          onClick={onToggleDetails}
          className="h-auto min-w-0 flex-1 justify-start gap-3 rounded-2xl px-1.5 py-1 text-left font-normal hover:bg-transparent dark:hover:bg-transparent"
        >
          <ConversationAvatar conversation={conversation} />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-sm font-semibold">{title}</span>
            <span
              className={cn(
                "truncate text-xs",
                typing.length > 0
                  ? "font-medium text-system-green-text"
                  : "text-muted-foreground",
              )}
            >
              {subtitle}
            </span>
          </span>
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => togglePinConversation(conversation.id)}
          aria-label={
            conversation.pinned
              ? "Désépingler la conversation"
              : "Épingler la conversation"
          }
          className="text-muted-foreground"
        >
          <HugeiconsIcon icon={conversation.pinned ? PinOffIcon : PinIcon} />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleDetails}
          aria-pressed={detailsOpen}
          aria-label="Détails de la conversation"
          className={cn(
            "text-muted-foreground",
            detailsOpen && "bg-muted text-foreground",
          )}
        >
          <HugeiconsIcon icon={InformationCircleIcon} />
        </Button>
      </header>

      <div className="relative min-h-0 flex-1">
        <div
          ref={scrollRef}
          onScroll={onScroll}
          style={{ overflowAnchor: "none" }}
          className="absolute inset-0 overflow-y-auto overscroll-contain bg-muted/50 px-2 py-3 [scrollbar-width:thin] sm:px-4 lg:px-8"
        >
          <div ref={contentRef} className="flex min-h-full flex-col">
          {days.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
              <ConversationAvatar conversation={conversation} size="xl" />
              <p className="text-sm font-medium">{title}</p>
              <p className="max-w-xs rounded-xl bg-card px-4 py-2 text-xs text-muted-foreground shadow-xs">
                Envoyez le premier message pour démarrer la conversation.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {days.map((day) => (
                <div key={day.key} className="flex flex-col gap-2">
                  <div className="sticky top-0 z-10 flex justify-center py-1">
                    <span className="rounded-lg bg-card/95 px-3 py-1 text-xs font-medium text-muted-foreground shadow-xs backdrop-blur">
                      {dayLabel(day.date, now)}
                    </span>
                  </div>
                  {day.blocks.map((block) => (
                    <MessageGroup
                      key={block.key}
                      block={block}
                      conversation={conversation}
                    />
                  ))}
                </div>
              ))}
            </div>
          )}
          </div>
        </div>
        {awayFromBottom && (
          <Button
            variant="outline"
            size="icon"
            onClick={() => scrollToBottom("smooth")}
            aria-label="Aller au dernier message"
            className="absolute right-4 bottom-4 z-20 rounded-full bg-card shadow-md animate-in fade-in-0 zoom-in-90"
          >
            <HugeiconsIcon icon={ArrowDown01Icon} />
          </Button>
        )}
      </div>

      <MessageComposer
        conversationId={conversation.id}
        placeholder="Écrire un message"
      />
    </section>
  );
}

function MessageGroup({
  block,
  conversation,
}: {
  block: MessageBlock;
  conversation: Conversation;
}) {
  const { getMember } = useAppStore();
  const mine = block.authorId === CURRENT_USER_ID;
  const author = getMember(block.authorId);
  const showAuthor = conversation.kind === "group" && !mine;
  const parts = block.messages.flatMap(splitMessage);

  return (
    <div className="flex flex-col gap-0.5">
      {parts.map((message, index) => (
        <div
          key={message.id}
          className={cn("flex w-full items-start gap-2", mine && "justify-end")}
        >
          {showAuthor &&
            (index === 0 && author ? (
              <MemberAvatar member={author} className="mt-0.5" />
            ) : (
              <span className="w-8 shrink-0" />
            ))}
          <MessageBubble
            message={message}
            conversation={conversation}
            mine={mine}
            first={index === 0}
            author={showAuthor && index === 0 ? author : undefined}
            voiceAuthor={author}
          />
        </div>
      ))}
    </div>
  );
}

function Meta({
  message,
  conversation,
  mine,
  className,
}: {
  message: Message;
  conversation: Conversation;
  mine: boolean;
  className?: string;
}) {
  const read = isReadByAll(message, conversation);
  return (
    <span
      className={cn(
        "flex items-center gap-1 text-[11px] leading-none whitespace-nowrap tabular-nums",
        mine ? "text-primary-foreground/75" : "text-muted-foreground",
        className,
      )}
    >
      {fmt(new Date(message.sentAt), "HH:mm")}
      {mine && (
        <HugeiconsIcon
          icon={read ? TickDouble02Icon : Tick02Icon}
          className={cn(
            "size-3.5",
            read ? "text-primary-foreground" : "text-primary-foreground/60",
          )}
          aria-label={read ? "Lu" : "Envoyé"}
        />
      )}
    </span>
  );
}

function Tail({ mine }: { mine: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 8 13"
      className={cn(
        "absolute top-0 h-[13px] w-2",
        mine ? "-right-2 " + MINE_FILL : "-left-2 -scale-x-100 " + OTHER_FILL,
      )}
    >
      <path fill="currentColor" d="M0 0h8L1.5 9.5C1 10.2 0 9.9 0 9V0z" />
    </svg>
  );
}

function BubbleLinkPreview({
  url,
  preview,
  mine,
}: {
  url: string;
  preview?: LinkPreview;
  mine: boolean;
}) {
  const state = useLinkPreview(preview ? null : url, 0);
  const data = preview ?? (state.status === "ready" ? state.preview : undefined);
  if (!data) return null;
  return <LinkPreviewCard url={url} preview={data} mine={mine} />;
}

function MessageBubble({
  message,
  conversation,
  mine,
  first,
  author,
  voiceAuthor,
}: {
  message: MessagePart;
  conversation: Conversation;
  mine: boolean;
  first: boolean;
  author?: Member;
  voiceAuthor?: Member;
}) {
  const { deleteMessage } = useAppStore();
  const images = message.attachments.filter((a) => a.kind === "image");
  const audio = message.attachments.find((a) => a.kind === "audio");
  const files = message.attachments.filter((a) => a.kind === "file");
  const link = message.attachments.find((a) => a.kind === "link");
  const body = message.body.trim();
  const imagesOnly = images.length > 0 && !body && !audio && files.length === 0;
  const linkUrl = link?.url ?? extractUrls(body)[0];

  async function copy() {
    try {
      await navigator.clipboard.writeText(message.body);
      sileo.success({ title: "Message copié" });
    } catch {
      sileo.error({
        title: "Impossible de copier le message",
        description: "Autorisez l'accès au presse-papiers puis réessayez.",
      });
    }
  }

  const meta = (className?: string) => (
    <Meta
      message={message}
      conversation={conversation}
      mine={mine}
      className={className}
    />
  );

  return (
    <div
      className={cn(
        "group/message relative flex max-w-[85%] min-w-0 flex-col gap-1 rounded-2xl p-1 text-sm shadow-[0_1px_0.5px_rgb(0_0_0/0.13)] sm:max-w-[70%] lg:max-w-[60%]",
        mine ? MINE_BG : OTHER_BG,
        first && (mine ? "rounded-tr-none" : "rounded-tl-none"),
      )}
    >
      {first && <Tail mine={mine} />}

      {author && (
        <p
          className={cn(
            "truncate px-2 pt-0.5 text-[13px] font-semibold",
            COLORS[author.color].text,
          )}
        >
          {author.name}
        </p>
      )}

      {images.length > 0 && (
        <ImageGrid
          images={images}
          overlay={
            imagesOnly ? (
              <span className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-end bg-linear-to-t from-black/50 to-transparent px-2 pt-6 pb-1.5">
                {meta("text-white [&_svg]:text-white")}
              </span>
            ) : undefined
          }
        />
      )}

      {audio && (
        <div className="px-1">
          <VoiceNote
            attachment={audio}
            mine={mine}
            author={voiceAuthor}
            meta={body ? undefined : meta()}
          />
        </div>
      )}

      {files.map((file, index) => (
        <DocumentCard
          key={file.id}
          attachment={file}
          mine={mine}
          meta={!body && index === files.length - 1 ? meta() : undefined}
        />
      ))}

      {linkUrl && (
        <BubbleLinkPreview url={linkUrl} preview={link?.preview} mine={mine} />
      )}

      {body ? (
        <p className="relative px-2 pt-0.5 pb-1.5 leading-relaxed break-words whitespace-pre-wrap">
          {splitLinks(body).map((part, index) =>
            part.url ? (
              <a
                key={`${message.id}-${index.toString()}`}
                href={part.url}
                target="_blank"
                rel="noreferrer"
                className={cn(
                  "break-all underline underline-offset-2",
                  mine ? "text-primary-foreground" : "text-primary",
                )}
              >
                {part.text}
              </a>
            ) : (
              part.text
            ),
          )}
          <span
            aria-hidden="true"
            className={cn("inline-block", mine ? "w-15" : "w-11")}
          />
          {meta("absolute right-2 bottom-1.5")}
        </p>
      ) : (
        !imagesOnly &&
        !audio &&
        files.length === 0 && (
          <div className="flex justify-end px-2 pb-1">{meta()}</div>
        )
      )}

      {(body || mine) && (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label="Actions du message"
                className={cn(
                  "absolute top-1 right-1 z-10 rounded-full opacity-0 shadow-xs pointer-coarse:opacity-100 group-hover/message:opacity-100 focus-visible:opacity-100 aria-expanded:opacity-100",
                  mine
                    ? "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground dark:hover:bg-primary"
                    : OTHER_BG,
                )}
              />
            }
          >
            <HugeiconsIcon icon={ArrowDown01Icon} />
          </DropdownMenuTrigger>
          <DropdownMenuContent align={mine ? "end" : "start"} className="w-44">
            {body && (
              <DropdownMenuItem onClick={copy}>
                <HugeiconsIcon icon={Copy01Icon} />
                Copier
              </DropdownMenuItem>
            )}
            {mine && (
              <DropdownMenuItem
                variant="destructive"
                onClick={() => deleteMessage(message.sourceId)}
              >
                <HugeiconsIcon icon={Delete02Icon} />
                Supprimer
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}
