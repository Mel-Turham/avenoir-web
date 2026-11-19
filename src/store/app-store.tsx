"use client";

import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useReducer,
} from "react";
import type { CalendarEvent } from "@/features/calendar/types";
import type {
  Attachment,
  Conversation,
  ConversationDraft,
  Message,
} from "@/features/chat/types";
import type { Category } from "@/features/categories/types";
import {
  createMockNotifications,
  } from "@/features/notifications/mock";
import type { AppNotification } from "@/features/notifications/types";
import { defaultSettings } from "@/features/settings/mock";
import type { Settings } from "@/features/settings/types";
import { compareBy, type SortBy } from "@/features/tasks/lib/task-meta";
import type { Task, TaskColumn, TaskStatus } from "@/features/tasks/types";
import { DEFAULT_TASK_COLUMNS } from "@/features/tasks/types";
import { CURRENT_USER_ID, mockMembers } from "@/features/team/mock";
import type { Member } from "@/features/team/types";
import {
  createEmptyWorkspaceData,
  createMockWorkspaceData,
  DEFAULT_WORKSPACE_ID,
  mockWorkspaces,
} from "@/features/workspaces/mock";
import { invitationExpiry } from "@/features/workspaces/lib/roles";
import type {
  Invitation,
  Membership,
  Workspace,
  WorkspaceData,
  WorkspaceRole,
} from "@/features/workspaces/types";

const ACTIVE_WORKSPACE_KEY = "avenoir.active-workspace";

export type EventDraft = Partial<Omit<CalendarEvent, "id">>;

type EventDialogState =
  | { open: false }
  | { open: true; event?: CalendarEvent; draft?: EventDraft };

export type DetailTarget =
  | { type: "event"; id: string }
  | { type: "task"; id: string }
  | { type: "member"; id: string };

type State = {
  workspaces: Workspace[];
  activeWorkspaceId: string;
  workspaceData: Record<string, WorkspaceData>;
  allMembers: Member[];
  settings: Settings;
  eventDialog: EventDialogState;
  detail: DetailTarget | null;
  notifications: AppNotification[];
  chatFocusId: string | null;
};

type WorkspaceAction =
  | { type: "event/save"; event: CalendarEvent }
  | { type: "event/delete"; id: string }
  | { type: "task/save"; task: Task }
  | { type: "task/delete"; id: string }
  | { type: "task/update"; id: string; patch: Partial<Omit<Task, "id">> }
  | {
      type: "task/move";
      id: string;
      status: TaskStatus;
      beforeId: string | null;
    }
  | { type: "task/sort"; status: TaskStatus; by: SortBy }
  | { type: "category/save"; category: Category }
  | { type: "category/delete"; id: string }
  | { type: "taskColumn/save"; column: TaskColumn }
  | { type: "taskColumn/move"; id: string; beforeId: string | null }
  | { type: "invitation/send"; invitations: Invitation[] }
  | { type: "invitation/revoke"; id: string }
  | { type: "invitation/resend"; id: string; at: Date }
  | { type: "membership/role"; memberId: string; role: WorkspaceRole }
  | { type: "membership/remove"; memberId: string }
  | { type: "chat/send"; message: Message }
  | { type: "chat/read"; conversationId: string; memberId: string }
  | { type: "chat/pin"; conversationId: string }
  | { type: "chat/deleteMessage"; id: string }
  | { type: "chat/create"; conversation: Conversation };

export type InvitationDraft = Pick<Invitation, "email" | "role" | "message">;

type Action =
  | WorkspaceAction
  | { type: "workspace/save"; workspace: Workspace }
  | { type: "workspace/delete"; id: string }
  | { type: "workspace/switch"; id: string }
  | { type: "settings/update"; settings: Settings }
  | { type: "eventDialog/open"; event?: CalendarEvent; draft?: EventDraft }
  | { type: "eventDialog/close" }
  | { type: "detail/open"; target: DetailTarget }
  | { type: "detail/close" }
  | { type: "notification/push"; notification: AppNotification }
  | { type: "notification/read"; id: string; read: boolean; at: string }
  | { type: "notification/readAll"; at: string }
  | { type: "notification/archive"; id: string; archived: boolean; at: string }
  | { type: "notification/respond"; id: string; accept: boolean; at: string }
  | { type: "chat/focus"; conversationId: string | null };

function upsert<T extends { id: string }>(list: T[], item: T) {
  return list.some((i) => i.id === item.id)
    ? list.map((i) => (i.id === item.id ? item : i))
    : [...list, item];
}

function workspaceReducer(
  data: WorkspaceData,
  action: WorkspaceAction,
): WorkspaceData {
  switch (action.type) {
    case "event/save":
      return { ...data, events: upsert(data.events, action.event) };
    case "event/delete":
      return {
        ...data,
        events: data.events.filter((e) => e.id !== action.id),
      };
    case "task/save":
      return {
        ...data,
        tasks: data.tasks.some((t) => t.id === action.task.id)
          ? data.tasks.map((t) => (t.id === action.task.id ? action.task : t))
          : [action.task, ...data.tasks],
      };
    case "task/delete":
      return {
        ...data,
        tasks: data.tasks.filter((t) => t.id !== action.id),
      };
    case "task/update":
      return {
        ...data,
        tasks: data.tasks.map((t) =>
          t.id === action.id ? { ...t, ...action.patch } : t,
        ),
      };
    case "task/move": {
      const task = data.tasks.find((t) => t.id === action.id);
      if (!task) return data;
      const rest = data.tasks.filter((t) => t.id !== action.id);
      const completed = task.completed ?? task.status === "done";
      const moved = { ...task, status: action.status, completed };
      const target = action.beforeId
        ? rest.find(
            (t) => t.id === action.beforeId && t.status === action.status,
          )
        : undefined;
      const at = target ? rest.indexOf(target) : rest.length;
      return {
        ...data,
        tasks: [...rest.slice(0, at), moved, ...rest.slice(at)],
      };
    }
    case "task/sort": {
      const sorted = data.tasks
        .filter((t) => t.status === action.status)
        .sort(compareBy(action.by));
      let cursor = 0;
      return {
        ...data,
        tasks: data.tasks.map((t) =>
          t.status === action.status ? sorted[cursor++] : t,
        ),
      };
    }
    case "category/save":
      return {
        ...data,
        categories: upsert(data.categories, action.category),
      };
    case "category/delete": {
      const remaining = data.categories.filter((c) => c.id !== action.id);
      const fallback = remaining[0]?.id ?? "";
      return {
        ...data,
        categories: remaining,
        events: data.events.map((e) =>
          e.categoryId === action.id ? { ...e, categoryId: fallback } : e,
        ),
        tasks: data.tasks.map((t) =>
          t.categoryId === action.id ? { ...t, categoryId: fallback } : t,
        ),
      };
    }
    case "taskColumn/save":
      return {
        ...data,
        taskColumns: upsert(data.taskColumns, action.column),
      };
    case "taskColumn/move": {
      const col = data.taskColumns.find((c) => c.id === action.id);
      if (!col) return data;
      const rest = data.taskColumns.filter((c) => c.id !== action.id);
      const target = action.beforeId
        ? rest.find((c) => c.id === action.beforeId)
        : undefined;
      const at = target ? rest.indexOf(target) : rest.length;
      return {
        ...data,
        taskColumns: [...rest.slice(0, at), col, ...rest.slice(at)],
      };
    }
    case "invitation/send":
      return {
        ...data,
        invitations: [...action.invitations, ...data.invitations],
      };
    case "invitation/revoke":
      return {
        ...data,
        invitations: data.invitations.filter((i) => i.id !== action.id),
      };
    case "invitation/resend":
      return {
        ...data,
        invitations: data.invitations.map((i) =>
          i.id === action.id
            ? {
                ...i,
                invitedAt: action.at.toISOString(),
                expiresAt: invitationExpiry(action.at),
              }
            : i,
        ),
      };
    case "membership/role":
      if (action.role === "owner") return data;
      return {
        ...data,
        memberships: data.memberships.map((m) =>
          m.memberId === action.memberId && m.role !== "owner"
            ? { ...m, role: action.role }
            : m,
        ),
      };
    case "chat/send":
      return {
        ...data,
        messages: [...data.messages, action.message],
        conversations: data.conversations.map((c) =>
          c.id === action.message.conversationId
            ? {
                ...c,
                typingIds: c.typingIds.filter(
                  (id) => id !== action.message.authorId,
                ),
              }
            : c,
        ),
      };
    case "chat/read":
      return {
        ...data,
        messages: data.messages.map((m) =>
          m.conversationId === action.conversationId &&
          !m.readBy.includes(action.memberId)
            ? { ...m, readBy: [...m.readBy, action.memberId] }
            : m,
        ),
      };
    case "chat/pin":
      return {
        ...data,
        conversations: data.conversations.map((c) =>
          c.id === action.conversationId ? { ...c, pinned: !c.pinned } : c,
        ),
      };
    case "chat/deleteMessage":
      return {
        ...data,
        messages: data.messages.filter((m) => m.id !== action.id),
      };
    case "chat/create":
      return {
        ...data,
        conversations: [action.conversation, ...data.conversations],
      };
    case "membership/remove": {
      const target = data.memberships.find(
        (m) => m.memberId === action.memberId,
      );
      if (!target || target.role === "owner") return data;
      return {
        ...data,
        memberships: data.memberships.filter(
          (m) => m.memberId !== action.memberId,
        ),
        tasks: data.tasks.map((t) =>
          t.assigneeId === action.memberId ? { ...t, assigneeId: undefined } : t,
        ),
        conversations: data.conversations.map((c) =>
          c.kind === "group" && c.memberIds.includes(action.memberId)
            ? {
                ...c,
                memberIds: c.memberIds.filter((id) => id !== action.memberId),
              }
            : c,
        ),
        events: data.events.map((e) =>
          e.attendeeIds.includes(action.memberId)
            ? {
                ...e,
                attendeeIds: e.attendeeIds.filter(
                  (id) => id !== action.memberId,
                ),
              }
            : e,
        ),
      };
    }
  }
}

function switchTo(state: State, id: string): State {
  return {
    ...state,
    activeWorkspaceId: id,
    eventDialog: { open: false },
    detail: null,
  };
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "workspace/save": {
      const exists = state.workspaces.some((w) => w.id === action.workspace.id);
      const next = {
        ...state,
        workspaces: upsert(state.workspaces, action.workspace),
      };
      if (exists) return next;
      return switchTo(
        {
          ...next,
          workspaceData: {
            ...state.workspaceData,
            [action.workspace.id]: createEmptyWorkspaceData(),
          },
        },
        action.workspace.id,
      );
    }
    case "workspace/delete": {
      const target = state.workspaces.find((w) => w.id === action.id);
      if (!target || target.kind === "personal") return state;
      const { [action.id]: _removed, ...workspaceData } = state.workspaceData;
      const workspaces = state.workspaces.filter((w) => w.id !== action.id);
      const next = { ...state, workspaces, workspaceData };
      if (state.activeWorkspaceId !== action.id) return next;
      const fallback =
        workspaces.find((w) => w.kind === "personal") ?? workspaces[0];
      return switchTo(next, fallback.id);
    }
    case "notification/push":
      if (state.notifications.some((n) => n.id === action.notification.id)) {
        return state;
      }
      return {
        ...state,
        notifications: [action.notification, ...state.notifications],
      };
    case "notification/read":
      return {
        ...state,
        notifications: state.notifications.map((n) =>
          n.id === action.id
            ? { ...n, readAt: action.read ? action.at : null }
            : n,
        ),
      };
    case "notification/readAll":
      return {
        ...state,
        notifications: state.notifications.map((n) =>
          n.readAt || n.archivedAt ? n : { ...n, readAt: action.at },
        ),
      };
    case "notification/archive":
      return {
        ...state,
        notifications: state.notifications.map((n) =>
          n.id === action.id
            ? {
                ...n,
                archivedAt: action.archived ? action.at : null,
                readAt: n.readAt ?? action.at,
              }
            : n,
        ),
      };
    case "notification/respond": {
      const target = state.notifications.find((n) => n.id === action.id);
      if (!target || target.payload.kind !== "invitation") return state;
      const invitation = target.payload;
      const notifications = state.notifications.map((n) =>
        n.id === action.id
          ? {
              ...n,
              readAt: n.readAt ?? action.at,
              payload: {
                ...invitation,
                status: action.accept ? ("accepted" as const) : ("declined" as const),
              },
            }
          : n,
      );
      if (!action.accept || state.workspaceData[target.workspaceId]) {
        return { ...state, notifications };
      }
      const empty = createEmptyWorkspaceData(new Date(action.at));
      return {
        ...state,
        notifications,
        workspaces: [
          ...state.workspaces,
          {
            id: target.workspaceId,
            name: invitation.workspaceName,
            color: invitation.workspaceColor,
            kind: "team",
          },
        ],
        workspaceData: {
          ...state.workspaceData,
          [target.workspaceId]: {
            ...empty,
            memberships: [
              ...(target.actorId
                ? [{ memberId: target.actorId, role: "owner" as const, joinedAt: action.at }]
                : []),
              { memberId: CURRENT_USER_ID, role: invitation.role, joinedAt: action.at },
            ],
          },
        },
      };
    }
    case "chat/focus":
      return { ...state, chatFocusId: action.conversationId };
    case "workspace/switch":
      return switchTo(state, action.id);
    case "settings/update":
      return { ...state, settings: action.settings };
    case "eventDialog/open":
      return {
        ...state,
        eventDialog: { open: true, event: action.event, draft: action.draft },
      };
    case "eventDialog/close":
      return { ...state, eventDialog: { open: false } };
    case "detail/open":
      return { ...state, detail: action.target };
    case "detail/close":
      return { ...state, detail: null };
    default: {
      const deletedId =
        action.type === "event/delete" || action.type === "task/delete"
          ? action.id
          : action.type === "membership/remove"
            ? action.memberId
            : undefined;
      return {
        ...state,
        workspaceData: {
          ...state.workspaceData,
          [state.activeWorkspaceId]: workspaceReducer(
            state.workspaceData[state.activeWorkspaceId],
            action,
          ),
        },
        detail:
          deletedId && state.detail?.id === deletedId
            ? null
            : state.detail,
      };
    }
  }
}

function readActiveWorkspaceId() {
  try {
    const stored = localStorage.getItem(ACTIVE_WORKSPACE_KEY);
    return (
      mockWorkspaces.find((w) => w.id === stored)?.id ?? DEFAULT_WORKSPACE_ID
    );
  } catch {
    return DEFAULT_WORKSPACE_ID;
  }
}

function init(): State {
  const now = new Date();
  const workspaceData = createMockWorkspaceData(now);
  return {
    workspaces: mockWorkspaces,
    activeWorkspaceId: readActiveWorkspaceId(),
    workspaceData,
    allMembers: mockMembers,
    settings: defaultSettings,
    eventDialog: { open: false },
    detail: null,
    notifications: createMockNotifications(now, workspaceData),
    chatFocusId: null,
  };
}

type Store = Omit<State, "workspaceData" | "allMembers"> & {
  activeWorkspace: Workspace;
  events: CalendarEvent[];
  tasks: Task[];
  categories: Category[];
  taskColumns: TaskColumn[];
  members: Member[];
  memberships: Membership[];
  invitations: Invitation[];
  myRole: WorkspaceRole | null;
  roleOf: (memberId: string) => WorkspaceRole | null;
  sendInvitations: (drafts: InvitationDraft[]) => Invitation[];
  revokeInvitation: (id: string) => void;
  resendInvitation: (id: string) => void;
  updateMemberRole: (memberId: string, role: WorkspaceRole) => void;
  removeMember: (memberId: string) => void;
  conversations: Conversation[];
  messages: Message[];
  sendMessage: (
    conversationId: string,
    body: string,
    attachments?: Omit<Attachment, "id">[],
  ) => void;
  markConversationRead: (conversationId: string) => void;
  togglePinConversation: (conversationId: string) => void;
  deleteMessage: (id: string) => void;
  createConversation: (draft: ConversationDraft) => string;
  saveWorkspace: (workspace: Workspace) => void;
  deleteWorkspace: (id: string) => void;
  switchWorkspace: (id: string) => void;
  memberCountOf: (workspaceId: string) => number;
  saveEvent: (event: CalendarEvent) => void;
  deleteEvent: (id: string) => void;
  saveTask: (task: Task) => void;
  deleteTask: (id: string) => void;
  updateTask: (id: string, patch: Partial<Omit<Task, "id">>) => void;
  moveTask: (id: string, status: TaskStatus, beforeId: string | null) => void;
  sortStatus: (status: TaskStatus, by: SortBy) => void;
  saveCategory: (category: Category) => void;
  deleteCategory: (id: string) => void;
  saveTaskColumn: (column: TaskColumn) => void;
  moveTaskColumn: (id: string, beforeId: string | null) => void;
  updateSettings: (settings: Settings) => void;
  pushNotification: (notification: AppNotification) => void;
  setNotificationRead: (id: string, read?: boolean) => void;
  markAllNotificationsRead: () => void;
  archiveNotification: (id: string, archived?: boolean) => void;
  respondToInvitation: (id: string, accept: boolean) => void;
  focusConversation: (conversationId: string | null) => void;
  openNewEvent: (draft?: EventDraft) => void;
  openEditEvent: (event: CalendarEvent) => void;
  closeEventDialog: () => void;
  openDetail: (target: DetailTarget) => void;
  closeDetail: () => void;
  getCategory: (id: string) => Category | undefined;
  getMember: (id: string) => Member | undefined;
};

function roleIn(data: WorkspaceData, memberId: string) {
  return data.memberships.find((m) => m.memberId === memberId)?.role ?? null;
}

const StoreContext = createContext<Store | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, init);

  const { workspaceData, allMembers, ...shared } = state;
  const { activeWorkspaceId } = state;
  const active = workspaceData[activeWorkspaceId];

  useEffect(() => {
    try {
      localStorage.setItem(ACTIVE_WORKSPACE_KEY, activeWorkspaceId);
    } catch {}
  }, [activeWorkspaceId]);

  const store: Store = {
    ...shared,
    activeWorkspace:
      state.workspaces.find((w) => w.id === activeWorkspaceId) ??
      state.workspaces[0],
    events: active.events,
    tasks: active.tasks,
    categories: active.categories,
    taskColumns: active.taskColumns ?? DEFAULT_TASK_COLUMNS,
    members: allMembers.filter((m) =>
      active.memberships.some((ms) => ms.memberId === m.id),
    ),
    memberships: active.memberships,
    invitations: active.invitations,
    myRole: roleIn(active, CURRENT_USER_ID),
    roleOf: (memberId) => roleIn(active, memberId),
    sendInvitations: (drafts) => {
      const now = new Date();
      const invitations = drafts.map((draft) => ({
        ...draft,
        id: newId("inv"),
        invitedById: CURRENT_USER_ID,
        invitedAt: now.toISOString(),
        expiresAt: invitationExpiry(now),
      }));
      dispatch({ type: "invitation/send", invitations });
      return invitations;
    },
    revokeInvitation: (id) => dispatch({ type: "invitation/revoke", id }),
    resendInvitation: (id) =>
      dispatch({ type: "invitation/resend", id, at: new Date() }),
    updateMemberRole: (memberId, role) =>
      dispatch({ type: "membership/role", memberId, role }),
    removeMember: (memberId) =>
      dispatch({ type: "membership/remove", memberId }),
    conversations: active.conversations,
    messages: active.messages,
    sendMessage: (conversationId, body, attachments = []) => {
      const id = newId("msg");
      dispatch({
        type: "chat/send",
        message: {
          id,
          conversationId,
          authorId: CURRENT_USER_ID,
          body,
          sentAt: new Date().toISOString(),
          attachments: attachments.map((attachment, index) => ({
            ...attachment,
            id: `${id}-a${index}`,
          })),
          readBy: [CURRENT_USER_ID],
        },
      });
    },
    markConversationRead: (conversationId) => {
      const unread = active.messages.some(
        (m) =>
          m.conversationId === conversationId &&
          !m.readBy.includes(CURRENT_USER_ID),
      );
      if (unread) {
        dispatch({
          type: "chat/read",
          conversationId,
          memberId: CURRENT_USER_ID,
        });
      }
    },
    togglePinConversation: (conversationId) =>
      dispatch({ type: "chat/pin", conversationId }),
    deleteMessage: (id) => dispatch({ type: "chat/deleteMessage", id }),
    createConversation: (draft) => {
      const memberIds = [
        CURRENT_USER_ID,
        ...draft.memberIds.filter((id) => id !== CURRENT_USER_ID),
      ];
      if (draft.kind === "direct") {
        const existing = active.conversations.find(
          (c) =>
            c.kind === "direct" &&
            c.memberIds.length === memberIds.length &&
            memberIds.every((id) => c.memberIds.includes(id)),
        );
        if (existing) return existing.id;
      }
      const conversation: Conversation = {
        id: newId("conv"),
        kind: draft.kind,
        name: draft.name,
        description: draft.description,
        color: draft.kind === "group" ? "blue" : undefined,
        memberIds,
        pinned: false,
        createdById: CURRENT_USER_ID,
        createdAt: new Date().toISOString(),
        typingIds: [],
      };
      dispatch({ type: "chat/create", conversation });
      return conversation.id;
    },
    saveWorkspace: (workspace) =>
      dispatch({ type: "workspace/save", workspace }),
    deleteWorkspace: (id) => dispatch({ type: "workspace/delete", id }),
    switchWorkspace: (id) => dispatch({ type: "workspace/switch", id }),
    memberCountOf: (id) => workspaceData[id]?.memberships.length ?? 0,
    saveEvent: (event) => dispatch({ type: "event/save", event }),
    deleteEvent: (id) => dispatch({ type: "event/delete", id }),
    saveTask: (task) => dispatch({ type: "task/save", task }),
    deleteTask: (id) => dispatch({ type: "task/delete", id }),
    updateTask: (id, patch) => dispatch({ type: "task/update", id, patch }),
    moveTask: (id, status, beforeId) =>
      dispatch({ type: "task/move", id, status, beforeId }),
    sortStatus: (status, by) => dispatch({ type: "task/sort", status, by }),
    saveCategory: (category) => dispatch({ type: "category/save", category }),
    deleteCategory: (id) => dispatch({ type: "category/delete", id }),
    saveTaskColumn: (column) =>
      dispatch({ type: "taskColumn/save", column }),
    moveTaskColumn: (id, beforeId) =>
      dispatch({ type: "taskColumn/move", id, beforeId }),
    updateSettings: (settings) =>
      dispatch({ type: "settings/update", settings }),
    pushNotification: (notification) =>
      dispatch({
        type: "notification/push",
        notification: { ...notification, createdAt: new Date().toISOString() },
      }),
    setNotificationRead: (id, read = true) =>
      dispatch({
        type: "notification/read",
        id,
        read,
        at: new Date().toISOString(),
      }),
    markAllNotificationsRead: () =>
      dispatch({ type: "notification/readAll", at: new Date().toISOString() }),
    archiveNotification: (id, archived = true) =>
      dispatch({
        type: "notification/archive",
        id,
        archived,
        at: new Date().toISOString(),
      }),
    respondToInvitation: (id, accept) =>
      dispatch({
        type: "notification/respond",
        id,
        accept,
        at: new Date().toISOString(),
      }),
    focusConversation: (conversationId) =>
      dispatch({ type: "chat/focus", conversationId }),
    openNewEvent: (draft) => dispatch({ type: "eventDialog/open", draft }),
    openEditEvent: (event) => dispatch({ type: "eventDialog/open", event }),
    closeEventDialog: () => dispatch({ type: "eventDialog/close" }),
    openDetail: (target) => dispatch({ type: "detail/open", target }),
    closeDetail: () => dispatch({ type: "detail/close" }),
    getCategory: (id) => active.categories.find((c) => c.id === id),
    getMember: (id) => allMembers.find((m) => m.id === id),
  };

  return (
    <StoreContext.Provider value={store}>{children}</StoreContext.Provider>
  );
}

export function useAppStore() {
  const store = useContext(StoreContext);
  if (!store) {
    throw new Error("useAppStore doit être utilisé dans <AppStoreProvider>");
  }
  return store;
}

export function newId(prefix: string) {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}
