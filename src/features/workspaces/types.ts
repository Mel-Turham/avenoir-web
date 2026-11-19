import type { CalendarEvent } from "@/features/calendar/types";
import type { Conversation, Message } from "@/features/chat/types";
import type { Category } from "@/features/categories/types";
import type { Task, TaskColumn } from "@/features/tasks/types";
import type { ColorKey } from "@/lib/colors";

export type WorkspaceKind = "personal" | "team";

export type Workspace = {
  id: string;
  name: string;
  color: ColorKey;
  kind: WorkspaceKind;
};

export type WorkspaceRole = "owner" | "admin" | "member";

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
  invitedById: string;
  invitedAt: string;
  expiresAt: string;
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
