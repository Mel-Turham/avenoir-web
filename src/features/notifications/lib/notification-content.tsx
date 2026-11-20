import {
  BubbleChatIcon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  Mail01Icon,
  TaskAdd01Icon,
  UserAdd01Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";
import {
  differenceInCalendarDays,
  formatDistanceToNow,
  formatDistanceToNowStrict,
} from "date-fns";
import { fr } from "date-fns/locale";
import type { ReactNode } from "react";
import type {
  AppNotification,
  NotificationKind,
} from "@/features/notifications/types";
import type { Member } from "@/features/team/types";
import { ROLE_LABELS } from "@/features/workspaces/lib/roles";

export const KIND_META: Record<
  NotificationKind,
  {
    icon: typeof Mail01Icon;
    badge: string;
    label: string;
    toast: { title: string; badge: string; button: string };
  }
> = {
  invitation: {
    icon: Mail01Icon,
    badge: "bg-system-purple text-white",
    label: "Invitation",
    toast: {
      title: "normal-case! text-system-purple!",
      badge: "bg-system-purple/15! text-system-purple!",
      button:
        "bg-system-purple/12! text-system-purple! hover:bg-system-purple/20!",
    },
  },
  member_joined: {
    icon: UserAdd01Icon,
    badge: "bg-system-green text-white",
    label: "Nouveau membre",
    toast: {
      title: "normal-case! text-system-green-text!",
      badge: "bg-system-green/15! text-system-green!",
      button:
        "bg-system-green/12! text-system-green-text! hover:bg-system-green/20!",
    },
  },
  task_reminder: {
    icon: Clock01Icon,
    badge: "bg-system-orange text-white",
    label: "Rappel",
    toast: {
      title: "normal-case! text-system-orange-text!",
      badge: "bg-system-orange/15! text-system-orange!",
      button:
        "bg-system-orange/12! text-system-orange-text! hover:bg-system-orange/20!",
    },
  },
  message: {
    icon: BubbleChatIcon,
    badge: "bg-primary text-primary-foreground",
    label: "Message",
    toast: {
      title: "normal-case! text-primary!",
      badge: "bg-primary/15! text-primary!",
      button: "bg-primary/12! text-primary! hover:bg-primary/20!",
    },
  },
  task_assigned: {
    icon: TaskAdd01Icon,
    badge: "bg-system-blue text-white",
    label: "Tâche assignée",
    toast: {
      title: "normal-case! text-system-blue-text!",
      badge: "bg-system-blue/15! text-system-blue!",
      button:
        "bg-system-blue/12! text-system-blue-text! hover:bg-system-blue/20!",
    },
  },
  group_added: {
    icon: UserGroupIcon,
    badge: "bg-primary text-primary-foreground",
    label: "Nouveau groupe",
    toast: {
      title: "normal-case! text-primary!",
      badge: "bg-primary/15! text-primary!",
      button: "bg-primary/12! text-primary! hover:bg-primary/20!",
    },
  },
  task_completed: {
    icon: CheckmarkCircle02Icon,
    badge: "bg-system-green text-white",
    label: "Tâche terminée",
    toast: {
      title: "normal-case! text-system-green-text!",
      badge: "bg-system-green/15! text-system-green!",
      button:
        "bg-system-green/12! text-system-green-text! hover:bg-system-green/20!",
    },
  },
};

function Strong({ children }: { children: ReactNode }) {
  return <strong className="font-semibold text-foreground">{children}</strong>;
}

export function relativeDue(iso: string, now = new Date()) {
  const date = new Date(iso);
  const distance = formatDistanceToNow(date, { locale: fr });
  return date.getTime() >= now.getTime()
    ? `dans ${distance}`
    : `il y a ${distance}`;
}

export function timeAgo(iso: string) {
  const distance = formatDistanceToNowStrict(new Date(iso), { locale: fr });
  return distance.startsWith("0 ") ? "à l’instant" : `il y a ${distance}`;
}

export function notificationSentence(
  notification: AppNotification,
  actor: Member | undefined,
  workspaceName: string | undefined,
): ReactNode {
  const { payload } = notification;
  const who = <Strong>{actor?.name ?? "Quelqu’un"}</Strong>;
  switch (payload.kind) {
    case "invitation":
      return (
        <>
          {who} vous invite à rejoindre <Strong>{payload.workspaceName}</Strong>{" "}
          en tant que {ROLE_LABELS[payload.role].toLowerCase()}
        </>
      );
    case "member_joined":
      return (
        <>
          {who} a rejoint <Strong>{workspaceName ?? "l’espace"}</Strong> en tant
          que {ROLE_LABELS[payload.role].toLowerCase()}
        </>
      );
    case "task_reminder":
      return (
        <>
          <Strong>{payload.taskTitle}</Strong> arrive à échéance{" "}
          {relativeDue(payload.dueAt)}
        </>
      );
    case "message":
      return payload.conversationName ? (
        <>
          {who} a écrit dans <Strong>{payload.conversationName}</Strong>
        </>
      ) : (
        <>
          {who} vous a envoyé{" "}
          {payload.count > 1 ? `${payload.count} messages` : "un message"}
        </>
      );
    case "task_assigned":
      return (
        <>
          {who} vous a assigné <Strong>{payload.taskTitle}</Strong>
        </>
      );
    case "task_completed":
      return (
        <>
          {who} a terminé <Strong>{payload.taskTitle}</Strong>
        </>
      );
    case "group_added":
      return (
        <>
          {who} vous a ajouté au groupe{" "}
          <Strong>{payload.conversationName}</Strong>
        </>
      );
  }
}

export function dayGroup(iso: string, now = new Date()) {
  const days = differenceInCalendarDays(now, new Date(iso));
  if (days <= 0) return "Aujourd’hui";
  if (days === 1) return "Hier";
  if (days < 7) return "Cette semaine";
  return "Plus ancien";
}
