import type {
  AppNotification,
  NotificationPayload,
} from "@/features/notifications/types";
import type { Task } from "@/features/tasks/types";
import { CURRENT_USER_ID } from "@/features/team/mock";
import type { WorkspaceData } from "@/features/workspaces/types";

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const INVITING_WORKSPACE_ID = "ws-nova";

function at(now: Date, ago: number) {
  return new Date(now.getTime() - ago).toISOString();
}

function make(
  id: string,
  workspaceId: string,
  payload: NotificationPayload,
  createdAt: string,
  options: { actorId?: string; read?: boolean; archived?: boolean } = {},
): AppNotification {
  return {
    id,
    workspaceId,
    actorId: options.actorId,
    createdAt,
    readAt: options.read ? createdAt : null,
    archivedAt: options.archived ? createdAt : null,
    payload,
  };
}

function openTasks(tasks: Task[]) {
  const open = tasks.filter((t) => t.status !== "done");
  const mine = open.filter((t) => t.assigneeId === CURRENT_USER_ID);
  return mine.length >= 3 ? mine : open;
}

function myOpenTasks(data: WorkspaceData | undefined) {
  return openTasks(data?.tasks ?? []);
}

export function createMockNotifications(
  now: Date,
  workspaceData: Record<string, WorkspaceData>,
): AppNotification[] {
  const team = workspaceData["ws-team"];
  const personal = workspaceData["ws-personal"];
  const [assigned, reminded, other] = myOpenTasks(team);
  const [personalTask] = myOpenTasks(personal);
  const completed = (team?.tasks ?? []).find(
    (t) => t.assigneeId && t.assigneeId !== CURRENT_USER_ID,
  );
  const list: AppNotification[] = [];

  list.push(
    make(
      "notif-invite-nova",
      INVITING_WORKSPACE_ID,
      {
        kind: "invitation",
        invitationId: "inv-nova-1",
        workspaceName: "Agence Nova",
        workspaceColor: "orange",
        role: "member",
        status: "pending",
      },
      at(now, 8 * MINUTE),
      { actorId: "m-2" },
    ),
    make(
      "notif-msg-aicha",
      "ws-team",
      {
        kind: "message",
        conversationId: "conv-team-3",
        preview: "On peut en parler aujourd’hui ?",
        count: 2,
      },
      at(now, 85 * MINUTE),
      { actorId: "m-4" },
    ),
    make(
      "notif-msg-group",
      "ws-team",
      {
        kind: "message",
        conversationId: "conv-team-0",
        conversationName: "Équipe produit",
        preview: "Le récap des retours utilisateurs est prêt.",
        count: 1,
      },
      at(now, 12 * MINUTE),
      { actorId: "m-6" },
    ),
    make(
      "notif-joined-clara",
      "ws-team",
      { kind: "member_joined", role: "member" },
      at(now, 3 * HOUR),
      { actorId: "m-8" },
    ),
  );

  if (assigned) {
    list.push(
      make(
        "notif-assigned-1",
        "ws-team",
        {
          kind: "task_assigned",
          taskId: assigned.id,
          taskTitle: assigned.title,
          priority: assigned.priority,
          dueAt: assigned.dueDate?.toISOString(),
        },
        at(now, 40 * MINUTE),
        { actorId: "m-2" },
      ),
    );
  }
  if (reminded) {
    list.push(
      make(
        "notif-reminder-team",
        "ws-team",
        {
          kind: "task_reminder",
          taskId: reminded.id,
          taskTitle: reminded.title,
          dueAt: new Date(now.getTime() + HOUR).toISOString(),
          personal: false,
        },
        at(now, 25 * MINUTE),
      ),
    );
  }
  if (personalTask) {
    list.push(
      make(
        "notif-reminder-personal",
        "ws-personal",
        {
          kind: "task_reminder",
          taskId: personalTask.id,
          taskTitle: personalTask.title,
          dueAt: new Date(now.getTime() + DAY).toISOString(),
          personal: true,
        },
        at(now, 5 * HOUR),
        { read: true },
      ),
    );
  }
  if (completed) {
    list.push(
      make(
        "notif-completed-1",
        "ws-team",
        {
          kind: "task_completed",
          taskId: completed.id,
          taskTitle: completed.title,
        },
        at(now, 26 * HOUR),
        { actorId: completed.assigneeId, read: true },
      ),
    );
  }
  if (other) {
    list.push(
      make(
        "notif-assigned-old",
        "ws-team",
        {
          kind: "task_assigned",
          taskId: other.id,
          taskTitle: other.title,
          priority: other.priority,
          dueAt: other.dueDate?.toISOString(),
        },
        at(now, 3 * DAY),
        { actorId: "m-4", read: true, archived: true },
      ),
    );
  }

  return list;
}

export function createIncomingNotifications(
  now: Date,
  workspaceId: string,
  tasks: Task[],
): { delay: number; notification: AppNotification }[] {
  const [task] = openTasks(tasks).slice(3);
  const incoming: { delay: number; notification: AppNotification }[] = [];
  if (workspaceId === "ws-team") {
    incoming.push({
      delay: 6000,
      notification: make(
        "notif-live-message",
        workspaceId,
        {
          kind: "message",
          conversationId: "conv-team-1",
          preview: "Tu as vu mes retours sur le dark mode ?",
          count: 1,
        },
        now.toISOString(),
        { actorId: "m-2" },
      ),
    });
  }
  if (task) {
    incoming.push({
      delay: 16000,
      notification: make(
        "notif-live-assigned",
        workspaceId,
        {
          kind: "task_assigned",
          taskId: task.id,
          taskTitle: task.title,
          priority: task.priority,
          dueAt: task.dueDate?.toISOString(),
        },
        now.toISOString(),
        { actorId: workspaceId === "ws-team" ? "m-5" : undefined },
      ),
    });
  }
  return incoming;
}
