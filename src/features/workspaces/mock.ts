import { createMockEvents } from "@/features/calendar/mock";
import { createMockChat } from "@/features/chat/mock";
import { mockCategories } from "@/features/categories/mock";
import { createMockTasks } from "@/features/tasks/mock";
import { DEFAULT_TASK_COLUMNS } from "@/features/tasks/types";
import { CURRENT_USER_ID, mockMembers } from "@/features/team/mock";
import { invitationExpiry } from "@/features/workspaces/lib/roles";
import type {
  Invitation,
  Membership,
  Workspace,
  WorkspaceData,
  WorkspaceRole,
} from "@/features/workspaces/types";

export const DEFAULT_WORKSPACE_ID = "ws-team";

export const mockWorkspaces: Workspace[] = [
  {
    id: "ws-personal",
    name: "Espace personnel",
    color: "blue",
    kind: "personal",
  },
  {
    id: DEFAULT_WORKSPACE_ID,
    name: "Équipe Avenoir",
    color: "purple",
    kind: "team",
  },
  { id: "ws-studio", name: "Studio Créatif", color: "pink", kind: "team" },
];

const daysAgo = (now: Date, days: number) =>
  new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

function membership(
  memberId: string,
  role: WorkspaceRole,
  joinedAt: Date,
): Membership {
  return { memberId, role, joinedAt: joinedAt.toISOString() };
}

function invitation(
  now: Date,
  email: string,
  role: Invitation["role"],
  sentDaysAgo: number,
): Invitation {
  const invitedAt = daysAgo(now, sentDaysAgo);
  return {
    id: `inv-${email.split("@")[0]}`,
    email,
    role,
    invitedById: CURRENT_USER_ID,
    invitedAt: invitedAt.toISOString(),
    expiresAt: invitationExpiry(invitedAt),
  };
}

function scopedTo(
  key: string,
  memberships: Membership[],
  invitations: Invitation[],
  now: Date,
): WorkspaceData {
  const memberIds = memberships.map((m) => m.memberId);
  return {
    memberships,
    invitations,
    ...createMockChat(key, memberIds, now),
    categories: mockCategories,
    taskColumns: DEFAULT_TASK_COLUMNS,
    tasks: createMockTasks(now).filter(
      (t) => t.assigneeId && memberIds.includes(t.assigneeId),
    ),
    events: createMockEvents(now)
      .map((e) => ({
        ...e,
        attendeeIds: e.attendeeIds.filter((id) => memberIds.includes(id)),
      }))
      .filter((e) => e.attendeeIds.length > 0),
  };
}

export function createMockWorkspaceData(
  now: Date,
): Record<string, WorkspaceData> {
  return {
    "ws-personal": scopedTo(
      "personal",
      [membership(CURRENT_USER_ID, "owner", daysAgo(now, 120))],
      [],
      now,
    ),
    [DEFAULT_WORKSPACE_ID]: scopedTo(
      "team",
      mockMembers.map((m, index) =>
        membership(
          m.id,
          m.id === CURRENT_USER_ID ? "owner" : index <= 2 ? "admin" : "member",
          daysAgo(now, 90 - index * 9),
        ),
      ),
      [
        invitation(now, "nora.k@avenoir.app", "member", 1),
        invitation(now, "theo.dupont@gmail.com", "admin", 3),
        invitation(now, "julie@studio-nova.fr", "member", 9),
      ],
      now,
    ),
    "ws-studio": scopedTo(
      "studio",
      [
        membership("m-2", "owner", daysAgo(now, 60)),
        membership(CURRENT_USER_ID, "admin", daysAgo(now, 45)),
        membership("m-5", "member", daysAgo(now, 20)),
      ],
      [invitation(now, "maxime@studio-nova.fr", "member", 2)],
      now,
    ),
  };
}

export function createEmptyWorkspaceData(now = new Date()): WorkspaceData {
  return {
    memberships: [membership(CURRENT_USER_ID, "owner", now)],
    invitations: [],
    conversations: [],
    messages: [],
    categories: mockCategories,
    taskColumns: DEFAULT_TASK_COLUMNS,
    tasks: [],
    events: [],
  };
}
