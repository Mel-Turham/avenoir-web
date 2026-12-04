import {
  Archive02Icon,
  Delete02Icon,
  Folder01Icon,
  InboxIcon,
  MailBlockIcon,
  NoteEditIcon,
  SentIcon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { differenceInCalendarDays } from "date-fns";
import type {
  ComposeDraft,
  ComposeMode,
  MailAddress,
  MailFolder,
  MailAccount,
  MailFolderRole,
  MailSummary,
  StoredMail,
} from "@/features/mail/types";
import { capitalize, fmt } from "@/lib/date";

const ROLE_ICONS: Record<MailFolderRole, IconSvgElement> = {
  inbox: InboxIcon,
  drafts: NoteEditIcon,
  sent: SentIcon,
  archive: Archive02Icon,
  junk: MailBlockIcon,
  deleted: Delete02Icon,
};

export const folderIcon = (folder: MailFolder) =>
  folder.role ? ROLE_ICONS[folder.role] : Folder01Icon;

export const addressLabel = (address: MailAddress | null) =>
  address ? (address.name ?? address.email) : "Expéditeur inconnu";

export const initials = (address: MailAddress | null) => {
  const label = addressLabel(address);
  const parts = label.split(/[\s.@_-]+/).filter(Boolean);
  return `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`.toUpperCase();
};

export const isOutgoing = (folder: MailFolder | undefined) =>
  folder?.role === "sent" || folder?.role === "drafts";

export const counterpart = (message: MailSummary, outgoing: boolean) => {
  if (!outgoing) return addressLabel(message.from);
  const names = message.to.map(addressLabel);
  return names.length > 0 ? `À : ${names.join(", ")}` : "Sans destinataire";
};

export const messageDate = (message: MailSummary) =>
  message.receivedAt ?? message.sentAt;

export function listTime(iso: string | null, now: Date) {
  if (!iso) return "";
  const date = new Date(iso);
  const days = differenceInCalendarDays(now, date);
  if (days === 0) return fmt(date, "HH:mm");
  if (days === 1) return "Hier";
  if (days < 7) return capitalize(fmt(date, "EEEE"));
  if (date.getFullYear() === now.getFullYear()) return fmt(date, "d MMM");
  return fmt(date, "dd/MM/yy");
}

export function fullDate(iso: string | null) {
  if (!iso) return "";
  return capitalize(fmt(new Date(iso), "EEEE d MMMM yyyy 'à' HH:mm"));
}

const PREFIX = { reply: "RE", replyAll: "RE", forward: "TR" } as const;

const withPrefix = (subject: string, mode: Exclude<ComposeMode, "new">) => {
  const prefix = PREFIX[mode];
  return new RegExp(`^${prefix}\\s*:`, "i").test(subject)
    ? subject
    : `${prefix} : ${subject}`;
};

const sameAddress = (a: MailAddress, b: MailAddress) =>
  a.email.toLowerCase() === b.email.toLowerCase();

export function emptyDraft(accountId: string): ComposeDraft {
  return { accountId, mode: "new", to: [], cc: [], subject: "", body: "" };
}

export function draftFrom(
  message: StoredMail,
  mode: Exclude<ComposeMode, "new">,
  me: MailAddress,
): ComposeDraft {
  const subject = withPrefix(message.subject, mode);
  const base = { accountId: message.accountId, mode, source: message };
  if (mode === "forward") {
    return { ...base, to: [], cc: [], subject, body: "" };
  }
  const author = message.replyTo[0] ?? message.from;
  const to = author ? [author] : [];
  const cc =
    mode === "replyAll"
      ? [...message.to, ...message.cc].filter(
          (a) => !sameAddress(a, me) && !to.some((t) => sameAddress(t, a)),
        )
      : [];
  return { ...base, to, cc, subject, body: "" };
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function parseAddresses(value: string): MailAddress[] | null {
  const parts = value
    .split(/[,;\n]/)
    .map((p) => p.trim())
    .filter(Boolean);
  const list: MailAddress[] = [];
  for (const part of parts) {
    const match = part.match(/^(.*)<([^>]+)>$/);
    const email = (match?.[2] ?? part).trim();
    if (!EMAIL.test(email)) return null;
    const name = match?.[1]?.trim().replace(/^"|"$/g, "") || null;
    list.push({ name, email });
  }
  return list;
}

export const formatAddresses = (list: MailAddress[]) =>
  list.map((a) => (a.name ? `${a.name} <${a.email}>` : a.email)).join(", ");

export const MAX_MAIL_FILES = 10;
export const MAX_MAIL_BYTES = 25 * 1024 * 1024;

const BLOCKED_EXTENSIONS = new Set([
  "exe",
  "com",
  "bat",
  "cmd",
  "scr",
  "pif",
  "msi",
  "msp",
  "cpl",
  "jar",
  "js",
  "jse",
  "vbs",
  "vbe",
  "wsf",
  "wsh",
  "ps1",
  "psm1",
  "hta",
  "reg",
  "lnk",
  "dll",
]);

export function addFiles(current: File[], incoming: File[]) {
  const files = [...current];
  for (const file of incoming) {
    const extension = file.name.includes(".")
      ? (file.name.split(".").pop() ?? "").toLowerCase()
      : "";
    if (BLOCKED_EXTENSIONS.has(extension)) {
      return {
        files: current,
        error: `Les fichiers .${extension} ne peuvent pas être envoyés par e-mail.`,
      };
    }
    if (file.size === 0) {
      return { files: current, error: `« ${file.name} » est vide.` };
    }
    files.push(file);
  }
  if (files.length > MAX_MAIL_FILES) {
    return {
      files: current,
      error: `Vous pouvez joindre au plus ${MAX_MAIL_FILES} fichiers.`,
    };
  }
  const total = files.reduce((sum, f) => sum + f.size, 0);
  if (total > MAX_MAIL_BYTES) {
    return {
      files: current,
      error: "Les pièces jointes ne doivent pas dépasser 25 Mo au total.",
    };
  }
  return { files, error: null };
}

export const accountAddress = (account: MailAccount): MailAddress => ({
  name: account.displayName,
  email: account.email,
});

export const accountLabel = (account: MailAccount) =>
  account.displayName ?? account.email;

