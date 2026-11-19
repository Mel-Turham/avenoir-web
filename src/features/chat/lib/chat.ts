import { differenceInCalendarDays, isSameDay } from "date-fns";
import type { Attachment, Conversation, Message } from "@/features/chat/types";
import { CURRENT_USER_ID } from "@/features/team/mock";
import type { Member } from "@/features/team/types";
import { capitalize, fmt } from "@/lib/date";

const GROUP_WINDOW = 5 * 60 * 1000;

export function otherMember(
  conversation: Conversation,
  getMember: (id: string) => Member | undefined,
) {
  const id = conversation.memberIds.find((m) => m !== CURRENT_USER_ID);
  return id ? getMember(id) : undefined;
}

export function conversationTitle(
  conversation: Conversation,
  getMember: (id: string) => Member | undefined,
) {
  if (conversation.kind === "group") return conversation.name ?? "Groupe";
  return otherMember(conversation, getMember)?.name ?? "Conversation";
}

export function messagesOf(messages: Message[], conversationId: string) {
  return messages.filter((m) => m.conversationId === conversationId);
}

export function unreadCount(messages: Message[], conversationId: string) {
  return messages.filter(
    (m) =>
      m.conversationId === conversationId &&
      !m.readBy.includes(CURRENT_USER_ID),
  ).length;
}

export function totalUnread(messages: Message[]) {
  return messages.filter((m) => !m.readBy.includes(CURRENT_USER_ID)).length;
}

export function lastMessage(messages: Message[], conversationId: string) {
  let last: Message | undefined;
  for (const message of messages) {
    if (message.conversationId !== conversationId) continue;
    if (!last || message.sentAt > last.sentAt) last = message;
  }
  return last;
}

export type PreviewKind = "text" | "image" | "audio" | "file" | "link";

export function messagePreview(message: Message): {
  kind: PreviewKind;
  text: string;
} {
  const media = message.attachments.find((a) => a.kind !== "link");
  const link = message.attachments.find((a) => a.kind === "link");
  const body = message.body.trim();
  if (media?.kind === "audio") {
    return { kind: "audio", text: formatDuration(media.duration) };
  }
  if (media?.kind === "image") {
    const count = message.attachments.filter((a) => a.kind === "image").length;
    return {
      kind: "image",
      text: body || (count > 1 ? `${count} photos` : "Photo"),
    };
  }
  if (media?.kind === "file") return { kind: "file", text: body || media.name };
  if (link) return { kind: "link", text: body || link.url || link.name };
  return { kind: "text", text: body };
}

const TLDS = [
  "com", "net", "org", "io", "me", "dev", "app", "ai", "co", "so", "xyz",
  "info", "biz", "tech", "site", "online", "store", "shop", "blog", "page",
  "cloud", "design", "studio", "agency", "africa", "gg", "ly", "fm", "tv",
  "fr", "be", "ch", "ca", "uk", "de", "es", "it", "nl", "eu", "us", "lu",
  "pt", "br", "jp", "cn", "in", "ru", "re", "ci", "sn", "cm", "ma", "tn",
  "dz", "cd", "cg", "ga", "bj", "tg", "ml", "bf", "ne", "gn", "mg",
].join("|");

const URL_PATTERN = new RegExp(
  String.raw`(?<![@\w.\-/])(?:https?:\/\/[^\s<>"']+[^\s<>"'.,;:!?)\]]|(?:www\.)?(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+(?:${TLDS})(?![a-z0-9-])(?:[/?#][^\s<>"']*[^\s<>"'.,;:!?)\]])?)`,
  "gi",
);

export function normalizeUrl(raw: string) {
  return /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
}

export function splitLinks(text: string) {
  const parts: { text: string; url?: string }[] = [];
  let index = 0;
  for (const match of text.matchAll(URL_PATTERN)) {
    const start = match.index ?? 0;
    if (start > index) parts.push({ text: text.slice(index, start) });
    parts.push({ text: match[0], url: normalizeUrl(match[0]) });
    index = start + match[0].length;
  }
  if (index < text.length) parts.push({ text: text.slice(index) });
  return parts;
}

export function extractUrls(text: string) {
  return Array.from(new Set((text.match(URL_PATTERN) ?? []).map(normalizeUrl)));
}

export function hostname(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export type FileType = {
  ext: string;
  label: string;
  tone: string;
  document: boolean;
};

const FILE_TYPES: Record<string, Omit<FileType, "ext">> = {
  pdf: { label: "PDF", tone: "bg-system-red", document: true },
  doc: { label: "DOC", tone: "bg-system-blue", document: true },
  docx: { label: "DOCX", tone: "bg-system-blue", document: true },
  xls: { label: "XLS", tone: "bg-system-green", document: true },
  xlsx: { label: "XLSX", tone: "bg-system-green", document: true },
  csv: { label: "CSV", tone: "bg-system-green", document: true },
  ppt: { label: "PPT", tone: "bg-system-orange", document: true },
  pptx: { label: "PPTX", tone: "bg-system-orange", document: true },
  txt: { label: "TXT", tone: "bg-system-gray", document: true },
  zip: { label: "ZIP", tone: "bg-system-gray", document: false },
  rar: { label: "RAR", tone: "bg-system-gray", document: false },
  "7z": { label: "7Z", tone: "bg-system-gray", document: false },
};

export function fileType(name: string): FileType {
  const ext = name.includes(".") ? (name.split(".").pop() ?? "").toLowerCase() : "";
  const known = FILE_TYPES[ext];
  return {
    ext,
    label: known?.label ?? (ext.toUpperCase() || "FICHIER"),
    tone: known?.tone ?? "bg-system-gray",
    document: known?.document ?? false,
  };
}

export function listTime(iso: string, now: Date) {
  const date = new Date(iso);
  const days = differenceInCalendarDays(now, date);
  if (days === 0) return fmt(date, "HH:mm");
  if (days === 1) return "Hier";
  if (days < 7) return capitalize(fmt(date, "EEE"));
  return fmt(date, "dd/MM/yy");
}

export function dayLabel(date: Date, now: Date) {
  const days = differenceInCalendarDays(now, date);
  if (days === 0) return "Aujourd’hui";
  if (days === 1) return "Hier";
  return capitalize(fmt(date, days < 7 ? "EEEE" : "EEEE d MMMM"));
}

export type MessageBlock = {
  key: string;
  authorId: string;
  messages: Message[];
};

export type DaySection = {
  key: string;
  date: Date;
  blocks: MessageBlock[];
};

export function groupMessages(messages: Message[]): DaySection[] {
  const sorted = [...messages].sort((a, b) =>
    a.sentAt.localeCompare(b.sentAt),
  );
  const days: DaySection[] = [];
  for (const message of sorted) {
    const date = new Date(message.sentAt);
    let day = days.at(-1);
    if (!day || !isSameDay(day.date, date)) {
      day = { key: message.id, date, blocks: [] };
      days.push(day);
    }
    const block = day.blocks.at(-1);
    const previous = block?.messages.at(-1);
    if (
      block &&
      previous &&
      block.authorId === message.authorId &&
      date.getTime() - new Date(previous.sentAt).getTime() < GROUP_WINDOW
    ) {
      block.messages.push(message);
    } else {
      day.blocks.push({
        key: message.id,
        authorId: message.authorId,
        messages: [message],
      });
    }
  }
  return days;
}

export type MessagePart = Message & { sourceId: string };

export function splitMessage(message: Message): MessagePart[] {
  const files = message.attachments.filter((a) => a.kind === "file");
  if (files.length === 0) return [{ ...message, sourceId: message.id }];
  const rest = message.attachments.filter((a) => a.kind !== "file");
  const parts: MessagePart[] = files.map((file) => ({
    ...message,
    id: `${message.id}:${file.id}`,
    sourceId: message.id,
    body: "",
    attachments: [file],
  }));
  if (message.body.trim() || rest.length > 0) {
    parts.push({
      ...message,
      id: `${message.id}:text`,
      sourceId: message.id,
      attachments: rest,
    });
  }
  return parts;
}

export function isReadByAll(message: Message, conversation: Conversation) {
  return conversation.memberIds.every((id) => message.readBy.includes(id));
}

export function formatFileSize(bytes = 0) {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} Ko`;
  return `${(bytes / 1024 / 1024).toFixed(1).replace(".", ",")} Mo`;
}

export function formatDuration(seconds = 0) {
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}
