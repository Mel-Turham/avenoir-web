import type { TaskPriority } from "@/features/tasks/types";
import type { WorkspaceRole } from "@/features/workspaces/types";
import type { ColorKey } from "@/lib/colors";

type InvitationStatus = "pending" | "accepted" | "declined";

export type NotificationPayload =
  | {
      kind: "invitation";
      invitationId: string;
      workspaceName: string;
      workspaceColor: ColorKey;
      role: Exclude<WorkspaceRole, "owner">;
      status: InvitationStatus;
    }
  | {
      kind: "member_joined";
      role: WorkspaceRole;
    }
  | {
      kind: "task_reminder";
      taskId: string;
      taskTitle: string;
      dueAt: string;
      personal: boolean;
    }
  | {
      kind: "message";
      conversationId: string;
      conversationName?: string;
      preview: string;
      count: number;
    }
  | {
      kind: "task_assigned";
      taskId: string;
      taskTitle: string;
      priority: TaskPriority;
      dueAt?: string;
    }
  | {
      kind: "task_completed";
      taskId: string;
      taskTitle: string;
    }
  | {
      kind: "group_added";
      conversationId: string;
      conversationName: string;
    };

export type NotificationKind = NotificationPayload["kind"];

export type AppNotification = {
  id: string;
  workspaceId: string;
  actorId?: string;
  createdAt: string;
  readAt: string | null;
  archivedAt: string | null;
  payload: NotificationPayload;
};

export type NotificationFilter = "all" | "unread" | "archived";
