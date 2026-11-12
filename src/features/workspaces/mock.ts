import { createMockEvents } from "@/features/calendar/mock";
import { mockCategories } from "@/features/categories/mock";
import { createMockTasks } from "@/features/tasks/mock";
import { DEFAULT_TASK_COLUMNS } from "@/features/tasks/types";
import { CURRENT_USER_ID, mockMembers } from "@/features/team/mock";
import type { Workspace, WorkspaceData } from "@/features/workspaces/types";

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

function scopedTo(memberIds: string[], now: Date): WorkspaceData {
  return {
    memberIds,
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
    "ws-personal": scopedTo([CURRENT_USER_ID], now),
    [DEFAULT_WORKSPACE_ID]: scopedTo(
      mockMembers.map((m) => m.id),
      now,
    ),
    "ws-studio": scopedTo([CURRENT_USER_ID, "m-2", "m-5"], now),
  };
}

export function createEmptyWorkspaceData(): WorkspaceData {
  return {
    memberIds: [CURRENT_USER_ID],
    categories: mockCategories,
    taskColumns: DEFAULT_TASK_COLUMNS,
    tasks: [],
    events: [],
  };
}
