import { formatDistanceToNowStrict } from "date-fns";
import { fr } from "date-fns/locale";
import type { Presence } from "@/features/chat/lib/presence-store";
import { STATUS_LABELS } from "@/features/team/components/member-avatar";
import type { MemberStatus } from "@/features/team/types";

export function presenceLabel(presence: Presence) {
  if (presence.online) return "En ligne";
  if (!presence.lastSeenAt) return "Hors ligne";
  return `Vu il y a ${formatDistanceToNowStrict(new Date(presence.lastSeenAt), { locale: fr })}`;
}

export function directSubtitle(presence: Presence, status: MemberStatus) {
  const parts = [presenceLabel(presence)];
  if (status !== "available") parts.push(STATUS_LABELS[status]);
  return parts.join(" · ");
}
