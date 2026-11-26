import type { CalendarEvent } from "@/features/calendar/types";
import type { Category } from "@/features/categories/types";
import type { Conversation, Message } from "@/features/chat/types";
import type { Task, TaskColumn } from "@/features/tasks/types";
import type { InvitationStatus } from "@/shared/types/invitation";
import type { WorkspaceRole } from "@/shared/types/workspace";

export type {
  Permission,
  Workspace,
  WorkspaceKind,
  WorkspaceRole,
} from "@/shared/types/workspace";

export type Membership = {
  memberId: string;
  role: WorkspaceRole;
  joinedAt: string;
};

export type Invitation = {
  id: string;
  email: string;
  role: Exclude<WorkspaceRole, "owner">;
  message?: string;
  invitedById: string | null;
  invitedAt: string;
  expiresAt: string;
  status?: InvitationStatus;
  respondedAt?: string | null;
};

export type WorkspaceData = {
  events: CalendarEvent[];
  tasks: Task[];
  categories: Category[];
  taskColumns: TaskColumn[];
  memberships: Membership[];
  invitations: Invitation[];
  conversations: Conversation[];
  messages: Message[];
};
