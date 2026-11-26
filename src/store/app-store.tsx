"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { createStore, type StoreApi, useStore } from "zustand";
import { useShallow } from "zustand/react/shallow";
import type { CalendarEvent } from "@/features/calendar/types";
import type { Category } from "@/features/categories/types";
import type {
  Conversation,
  Message,
} from "@/features/chat/types";
import type { AppNotification } from "@/features/notifications/types";
import { compareBy, type SortBy } from "@/features/tasks/lib/task-meta";
import type { Task, TaskColumn, TaskStatus } from "@/features/tasks/types";
import { mockMembers } from "@/features/team/mock";
import type { Member } from "@/features/team/types";
import {
  createEmptyWorkspaceData,
} from "@/features/workspaces/mock";
import type {
  Invitation,
  Membership,
  Workspace,
  WorkspaceData,
  WorkspaceRole,
} from "@/features/workspaces/types";

const ACTIVE_WORKSPACE_KEY = "avenoir.active-workspace";

export function rememberActiveWorkspace(id: string) {
  try {
    localStorage.setItem(ACTIVE_WORKSPACE_KEY, id);
  } catch {}
}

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
  | { type: "taskColumn/save"; column: TaskColumn }
  | { type: "taskColumn/move"; id: string; beforeId: string | null }
  | { type: "membership/role"; memberId: string; role: WorkspaceRole }
  | { type: "membership/remove"; memberId: string };

export type ChatAction = Extract<
  Action,
  {
    type:
      | "chat/syncConversations"
      | "chat/syncMessages"
      | "chat/upsertConversation"
      | "chat/patchConversation"
      | "chat/removeConversation"
      | "chat/upsertMessage"
      | "chat/removeMessage"
      | "chat/markRead"
      | "chat/typing"
      | "chat/recording";
  }
>;

export type NotificationAction = Extract<
  Action,
  {
    type:
      | "notifications/sync"
      | "notifications/upsert"
      | "notifications/remove"
      | "notifications/readMany";
  }
>;

type Action =
  | WorkspaceAction
  | { type: "workspace/save"; workspace: Workspace }
  | { type: "workspace/delete"; id: string }
  | { type: "workspace/switch"; id: string }
  | { type: "workspace/sync"; workspaces: Workspace[] }
  | { type: "categories/sync"; workspaceId: string; categories: Category[] }
  | { type: "tasks/sync"; workspaceId: string; tasks: Task[] }
  | { type: "events/sync"; workspaceId: string; events: CalendarEvent[] }
  | {
      type: "events/replace";
      workspaceId: string;
      id: string;
      event: CalendarEvent;
    }
  | {
      type: "chat/syncConversations";
      workspaceId: string;
      conversations: Conversation[];
      lastMessages: Message[];
    }
  | {
      type: "chat/syncMessages";
      conversationId: string;
      messages: Message[];
    }
  | {
      type: "chat/upsertConversation";
      workspaceId: string;
      conversation: Conversation;
    }
  | {
      type: "chat/patchConversation";
      conversationId: string;
      patch: Partial<Omit<Conversation, "id">>;
    }
  | { type: "chat/removeConversation"; conversationId: string }
  | {
      type: "chat/upsertMessage";
      message: Message;
      replaceId?: string;
    }
  | { type: "chat/removeMessage"; conversationId: string; messageId: string }
  | {
      type: "chat/markRead";
      conversationId: string;
      userId: string;
      readAt: string;
    }
  | {
      type: "chat/typing";
      conversationId: string;
      userId: string;
      typing: boolean;
    }
  | {
      type: "chat/recording";
      conversationId: string;
      userId: string;
      recording: boolean;
    }
  | { type: "notifications/sync"; notifications: AppNotification[] }
  | { type: "notifications/upsert"; notification: AppNotification }
  | { type: "notifications/remove"; id: string }
  | { type: "notifications/readMany"; ids: string[]; readAt: string }
  | {
      type: "invitations/sync";
      workspaceId: string;
      invitations: Invitation[];
    }
  | { type: "taskColumns/sync"; workspaceId: string; columns: TaskColumn[] }
  | {
      type: "tasks/replace";
      workspaceId: string;
      id: string;
      task: Task;
    }
  | {
      type: "taskColumns/replace";
      workspaceId: string;
      id: string;
      column: TaskColumn;
    }
  | {
      type: "members/sync";
      workspaceId: string;
      members: Member[];
      memberships: Membership[];
    }
  | { type: "categories/upsert"; workspaceId: string; category: Category }
  | {
      type: "categories/remove";
      workspaceId: string;
      id: string;
      fallbackId: string;
    }
  | { type: "eventDialog/open"; event?: CalendarEvent; draft?: EventDraft }
  | { type: "eventDialog/close" }
  | { type: "detail/open"; target: DetailTarget }
  | { type: "detail/close" }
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

function withoutCategory(
  data: WorkspaceData,
  id: string,
  fallbackId: string,
): WorkspaceData {
  return {
    ...data,
    categories: data.categories.filter((c) => c.id !== id),
    events: data.events.map((e) =>
      e.categoryId === id ? { ...e, categoryId: fallbackId } : e,
    ),
    tasks: data.tasks.map((t) =>
      t.categoryId === id ? { ...t, categoryId: fallbackId } : t,
    ),
  };
}

function sameItems<T>(a: T[], b: T[]) {
  return a.length === b.length && a.every((item, index) => item === b[index]);
}

function replaceById<T extends { id: string }>(list: T[], id: string, item: T) {
  return list.some((i) => i.id === id)
    ? list.map((i) => (i.id === id ? item : i))
    : upsert(list, item);
}

function workspaceOfConversation(state: State, conversationId: string) {
  return Object.keys(state.workspaceData).find((id) =>
    state.workspaceData[id]?.conversations.some((c) => c.id === conversationId),
  );
}

function updateConversationData(
  state: State,
  conversationId: string,
  change: (data: WorkspaceData) => WorkspaceData,
): State {
  const workspaceId = workspaceOfConversation(state, conversationId);
  return workspaceId ? updateWorkspaceData(state, workspaceId, change) : state;
}

function mergeMessages(existing: Message[], incoming: Message[]) {
  if (incoming.length === 0) return existing;
  const byId = new Map(existing.map((m) => [m.id, m]));
  for (const message of incoming) byId.set(message.id, message);
  return [...byId.values()].sort((a, b) => a.sentAt.localeCompare(b.sentAt));
}

function updateWorkspaceData(
  state: State,
  workspaceId: string,
  change: (data: WorkspaceData) => WorkspaceData,
): State {
  const data = state.workspaceData[workspaceId];
  if (!data) return state;
  return {
    ...state,
    workspaceData: { ...state.workspaceData, [workspaceId]: change(data) },
  };
}

function switchTo(state: State, id: string): State {
  return {
    ...state,
    activeWorkspaceId: id,
    workspaceData: state.workspaceData[id]
      ? state.workspaceData
      : { ...state.workspaceData, [id]: createEmptyWorkspaceData() },
    eventDialog: { open: false },
    detail: null,
  };
}

function fallbackWorkspaceId(workspaces: Workspace[]) {
  return (workspaces.find((w) => w.kind === "personal") ?? workspaces[0])?.id;
}

function syncWorkspaces(state: State, workspaces: Workspace[]): State {
  if (state.workspaces === workspaces) return state;
  const workspaceData = Object.fromEntries(
    workspaces.map((w) => [
      w.id,
      state.workspaceData[w.id] ?? createEmptyWorkspaceData(),
    ]),
  );
  const next = { ...state, workspaces, workspaceData };
  if (workspaces.some((w) => w.id === state.activeWorkspaceId)) return next;
  const fallback = fallbackWorkspaceId(workspaces);
  return fallback ? switchTo(next, fallback) : next;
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
      const fallback = fallbackWorkspaceId(workspaces);
      return fallback ? switchTo(next, fallback) : next;
    }
    case "chat/focus":
      return { ...state, chatFocusId: action.conversationId };
    case "workspace/switch":
      return state.workspaces.some((w) => w.id === action.id)
        ? switchTo(state, action.id)
        : state;
    case "workspace/sync":
      return syncWorkspaces(state, action.workspaces);
    case "categories/sync":
      return updateWorkspaceData(state, action.workspaceId, (data) =>
        data.categories === action.categories
          ? data
          : { ...data, categories: action.categories },
      );
    case "tasks/sync":
      return updateWorkspaceData(state, action.workspaceId, (data) =>
        sameItems(data.tasks, action.tasks)
          ? data
          : { ...data, tasks: action.tasks },
      );
    case "events/sync":
      return updateWorkspaceData(state, action.workspaceId, (data) =>
        sameItems(data.events, action.events)
          ? data
          : { ...data, events: action.events },
      );
    case "events/replace":
      return {
        ...updateWorkspaceData(state, action.workspaceId, (data) => ({
          ...data,
          events: replaceById(data.events, action.id, action.event),
        })),
        detail:
          state.detail?.type === "event" && state.detail.id === action.id
            ? { type: "event", id: action.event.id }
            : state.detail,
      };
    case "chat/syncConversations":
      return updateWorkspaceData(state, action.workspaceId, (data) => ({
        ...data,
        conversations: action.conversations.map((c) => {
          const old = data.conversations.find((item) => item.id === c.id);
          return {
            ...c,
            typingIds: old?.typingIds ?? [],
            recordingIds: old?.recordingIds ?? [],
          };
        }),
        messages: mergeMessages(data.messages, action.lastMessages),
      }));
    case "chat/syncMessages":
      return updateConversationData(state, action.conversationId, (data) => ({
        ...data,
        messages: mergeMessages(data.messages, action.messages),
      }));
    case "chat/upsertConversation":
      return updateWorkspaceData(state, action.workspaceId, (data) => ({
        ...data,
        conversations: upsert(data.conversations, action.conversation),
      }));
    case "chat/patchConversation":
      return updateConversationData(state, action.conversationId, (data) => ({
        ...data,
        conversations: data.conversations.map((c) =>
          c.id === action.conversationId ? { ...c, ...action.patch } : c,
        ),
      }));
    case "chat/removeConversation":
      return updateConversationData(state, action.conversationId, (data) => ({
        ...data,
        conversations: data.conversations.filter(
          (c) => c.id !== action.conversationId,
        ),
        messages: data.messages.filter(
          (m) => m.conversationId !== action.conversationId,
        ),
      }));
    case "chat/upsertMessage":
      return updateConversationData(
        state,
        action.message.conversationId,
        (data) => {
          const messages = action.replaceId
            ? data.messages.filter((m) => m.id !== action.replaceId)
            : data.messages;
          return {
            ...data,
            messages: mergeMessages(messages, [action.message]),
            conversations: data.conversations.map((c) =>
              c.id === action.message.conversationId
                ? {
                    ...c,
                    lastMessageAt: action.message.sentAt,
                    typingIds: c.typingIds.filter(
                      (id) => id !== action.message.authorId,
                    ),
                    recordingIds: (c.recordingIds ?? []).filter(
                      (id) => id !== action.message.authorId,
                    ),
                  }
                : c,
            ),
          };
        },
      );
    case "chat/removeMessage":
      return updateConversationData(state, action.conversationId, (data) => ({
        ...data,
        messages: data.messages.filter((m) => m.id !== action.messageId),
      }));
    case "chat/markRead":
      return updateConversationData(state, action.conversationId, (data) => ({
        ...data,
        messages: data.messages.map((m) =>
          m.conversationId === action.conversationId &&
          m.sentAt <= action.readAt &&
          !m.readBy.includes(action.userId)
            ? { ...m, readBy: [...m.readBy, action.userId] }
            : m,
        ),
      }));
    case "chat/typing":
      return updateConversationData(state, action.conversationId, (data) => ({
        ...data,
        conversations: data.conversations.map((c) => {
          if (c.id !== action.conversationId) return c;
          const others = c.typingIds.filter((id) => id !== action.userId);
          return {
            ...c,
            typingIds: action.typing ? [...others, action.userId] : others,
          };
        }),
      }));
    case "chat/recording":
      return updateConversationData(state, action.conversationId, (data) => ({
        ...data,
        conversations: data.conversations.map((c) => {
          if (c.id !== action.conversationId) return c;
          const others = (c.recordingIds ?? []).filter(
            (id) => id !== action.userId,
          );
          return {
            ...c,
            recordingIds: action.recording
              ? [...others, action.userId]
              : others,
            typingIds: action.recording
              ? c.typingIds.filter((id) => id !== action.userId)
              : c.typingIds,
          };
        }),
      }));
    case "notifications/sync":
      return sameItems(state.notifications, action.notifications)
        ? state
        : { ...state, notifications: action.notifications };
    case "notifications/upsert":
      return {
        ...state,
        notifications: upsert(state.notifications, action.notification),
      };
    case "notifications/remove":
      return {
        ...state,
        notifications: state.notifications.filter((n) => n.id !== action.id),
      };
    case "notifications/readMany": {
      const ids = new Set(action.ids);
      return {
        ...state,
        notifications: state.notifications.map((n) =>
          ids.has(n.id) && !n.readAt ? { ...n, readAt: action.readAt } : n,
        ),
      };
    }
    case "invitations/sync":
      return updateWorkspaceData(state, action.workspaceId, (data) =>
        sameItems(data.invitations, action.invitations)
          ? data
          : { ...data, invitations: action.invitations },
      );
    case "taskColumns/sync":
      return updateWorkspaceData(state, action.workspaceId, (data) =>
        sameItems(data.taskColumns, action.columns)
          ? data
          : { ...data, taskColumns: action.columns },
      );
    case "tasks/replace":
      return {
        ...updateWorkspaceData(state, action.workspaceId, (data) => ({
          ...data,
          tasks: replaceById(data.tasks, action.id, action.task),
        })),
        detail:
          state.detail?.type === "task" && state.detail.id === action.id
            ? { type: "task", id: action.task.id }
            : state.detail,
      };
    case "taskColumns/replace":
      return updateWorkspaceData(state, action.workspaceId, (data) => ({
        ...data,
        taskColumns: replaceById(data.taskColumns, action.id, action.column),
        tasks:
          action.id === action.column.id
            ? data.tasks
            : data.tasks.map((t) =>
                t.status === action.id ? { ...t, status: action.column.id } : t,
              ),
      }));
    case "members/sync": {
      const known = new Map(state.allMembers.map((m) => [m.id, m]));
      for (const member of action.members) known.set(member.id, member);
      const next = updateWorkspaceData(state, action.workspaceId, (data) =>
        sameItems(data.memberships, action.memberships)
          ? data
          : { ...data, memberships: action.memberships },
      );
      return { ...next, allMembers: [...known.values()] };
    }
    case "categories/upsert":
      return updateWorkspaceData(state, action.workspaceId, (data) => ({
        ...data,
        categories: upsert(data.categories, action.category),
      }));
    case "categories/remove":
      return updateWorkspaceData(state, action.workspaceId, (data) =>
        withoutCategory(data, action.id, action.fallbackId),
      );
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

function readActiveWorkspaceId(workspaces: Workspace[]) {
  const fallback = fallbackWorkspaceId(workspaces) ?? "";
  try {
    const stored = localStorage.getItem(ACTIVE_WORKSPACE_KEY);
    return workspaces.find((w) => w.id === stored)?.id ?? fallback;
  } catch {
    return fallback;
  }
}

function init(workspaces: Workspace[]): State {
  return {
    workspaces,
    activeWorkspaceId: readActiveWorkspaceId(workspaces),
    workspaceData: Object.fromEntries(
      workspaces.map((w) => [w.id, createEmptyWorkspaceData()]),
    ),
    allMembers: mockMembers,
    eventDialog: { open: false },
    detail: null,
    notifications: [],
    chatFocusId: null,
  };
}

export type AppActions = {
  updateMemberRole: (memberId: string, role: WorkspaceRole) => void;
  removeMember: (memberId: string) => void;
  saveWorkspace: (workspace: Workspace) => void;
  deleteWorkspace: (id: string) => void;
  switchWorkspace: (id: string) => void;
  syncWorkspaces: (workspaces: Workspace[]) => void;
  syncCategories: (workspaceId: string, categories: Category[]) => void;
  syncTasks: (workspaceId: string, tasks: Task[]) => void;
  syncEvents: (workspaceId: string, events: CalendarEvent[]) => void;
  replaceEvent: (workspaceId: string, id: string, event: CalendarEvent) => void;
  syncInvitations: (workspaceId: string, invitations: Invitation[]) => void;
  chat: (action: ChatAction) => void;
  notificationsChanged: (action: NotificationAction) => void;
  syncTaskColumns: (workspaceId: string, columns: TaskColumn[]) => void;
  replaceTask: (workspaceId: string, id: string, task: Task) => void;
  replaceTaskColumn: (
    workspaceId: string,
    id: string,
    column: TaskColumn,
  ) => void;
  syncMembers: (
    workspaceId: string,
    members: Member[],
    memberships: Membership[],
  ) => void;
  upsertCategory: (workspaceId: string, category: Category) => void;
  removeCategory: (workspaceId: string, id: string, fallbackId: string) => void;
  saveEvent: (event: CalendarEvent) => void;
  deleteEvent: (id: string) => void;
  saveTask: (task: Task) => void;
  deleteTask: (id: string) => void;
  updateTask: (id: string, patch: Partial<Omit<Task, "id">>) => void;
  moveTask: (id: string, status: TaskStatus, beforeId: string | null) => void;
  sortStatus: (status: TaskStatus, by: SortBy) => void;
  saveTaskColumn: (column: TaskColumn) => void;
  moveTaskColumn: (id: string, beforeId: string | null) => void;
  focusConversation: (conversationId: string | null) => void;
  openNewEvent: (draft?: EventDraft) => void;
  openEditEvent: (event: CalendarEvent) => void;
  closeEventDialog: () => void;
  openDetail: (target: DetailTarget) => void;
  closeDetail: () => void;
};

export type AppState = State & { actions: AppActions };

type AppStore = StoreApi<AppState>;

function createAppStore(workspaces: Workspace[]): AppStore {
  return createStore<AppState>()((set) => {
    const dispatch = (action: Action) => set((state) => reducer(state, action));

    const actions: AppActions = {
      updateMemberRole: (memberId, role) =>
        dispatch({ type: "membership/role", memberId, role }),
      removeMember: (memberId) =>
        dispatch({ type: "membership/remove", memberId }),
      saveWorkspace: (workspace) =>
        dispatch({ type: "workspace/save", workspace }),
      deleteWorkspace: (id) => dispatch({ type: "workspace/delete", id }),
      switchWorkspace: (id) => dispatch({ type: "workspace/switch", id }),
      syncWorkspaces: (list) =>
        dispatch({ type: "workspace/sync", workspaces: list }),
      syncCategories: (workspaceId, categories) =>
        dispatch({ type: "categories/sync", workspaceId, categories }),
      syncTasks: (workspaceId, tasks) =>
        dispatch({ type: "tasks/sync", workspaceId, tasks }),
      syncEvents: (workspaceId, events) =>
        dispatch({ type: "events/sync", workspaceId, events }),
      replaceEvent: (workspaceId, id, event) =>
        dispatch({ type: "events/replace", workspaceId, id, event }),
      syncInvitations: (workspaceId, invitations) =>
        dispatch({ type: "invitations/sync", workspaceId, invitations }),
      chat: (action) => dispatch(action),
      notificationsChanged: (action) => dispatch(action),
      syncTaskColumns: (workspaceId, columns) =>
        dispatch({ type: "taskColumns/sync", workspaceId, columns }),
      replaceTask: (workspaceId, id, task) =>
        dispatch({ type: "tasks/replace", workspaceId, id, task }),
      replaceTaskColumn: (workspaceId, id, column) =>
        dispatch({ type: "taskColumns/replace", workspaceId, id, column }),
      syncMembers: (workspaceId, members, memberships) =>
        dispatch({ type: "members/sync", workspaceId, members, memberships }),
      upsertCategory: (workspaceId, category) =>
        dispatch({ type: "categories/upsert", workspaceId, category }),
      removeCategory: (workspaceId, id, fallbackId) =>
        dispatch({ type: "categories/remove", workspaceId, id, fallbackId }),
      saveEvent: (event) => dispatch({ type: "event/save", event }),
      deleteEvent: (id) => dispatch({ type: "event/delete", id }),
      saveTask: (task) => dispatch({ type: "task/save", task }),
      deleteTask: (id) => dispatch({ type: "task/delete", id }),
      updateTask: (id, patch) => dispatch({ type: "task/update", id, patch }),
      moveTask: (id, status, beforeId) =>
        dispatch({ type: "task/move", id, status, beforeId }),
      sortStatus: (status, by) => dispatch({ type: "task/sort", status, by }),
      saveTaskColumn: (column) =>
        dispatch({ type: "taskColumn/save", column }),
      moveTaskColumn: (id, beforeId) =>
        dispatch({ type: "taskColumn/move", id, beforeId }),
      focusConversation: (conversationId) =>
        dispatch({ type: "chat/focus", conversationId }),
      openNewEvent: (draft) => dispatch({ type: "eventDialog/open", draft }),
      openEditEvent: (event) => dispatch({ type: "eventDialog/open", event }),
      closeEventDialog: () => dispatch({ type: "eventDialog/close" }),
      openDetail: (target) => dispatch({ type: "detail/open", target }),
      closeDetail: () => dispatch({ type: "detail/close" }),
    };

    return { ...init(workspaces), actions };
  });
}

const StoreContext = createContext<AppStore | null>(null);

export function AppStoreProvider({
  workspaces,
  children,
}: {
  workspaces: Workspace[];
  children: ReactNode;
}) {
  const [store] = useState(() => createAppStore(workspaces));

  useEffect(() => {
    store.getState().actions.syncWorkspaces(workspaces);
  }, [store, workspaces]);

  useEffect(() => {
    const persist = (id: string) => {
      try {
        localStorage.setItem(ACTIVE_WORKSPACE_KEY, id);
      } catch {}
    };
    persist(store.getState().activeWorkspaceId);
    return store.subscribe((state, previous) => {
      if (state.activeWorkspaceId !== previous.activeWorkspaceId) {
        persist(state.activeWorkspaceId);
      }
    });
  }, [store]);

  return (
    <StoreContext.Provider value={store}>{children}</StoreContext.Provider>
  );
}

export function useAppStoreApi() {
  const store = useContext(StoreContext);
  if (!store) {
    throw new Error("useAppStore doit être utilisé dans <AppStoreProvider>");
  }
  return store;
}

export function useAppStore<T>(selector: (state: AppState) => T): T {
  return useStore(useAppStoreApi(), selector);
}

const NO_COLUMNS: TaskColumn[] = [];

export const selectActiveData = (state: State) =>
  state.workspaceData[state.activeWorkspaceId];
export const selectActiveWorkspace = (state: State) =>
  state.workspaces.find((w) => w.id === state.activeWorkspaceId) ??
  state.workspaces[0];
export const selectEvents = (state: State) => selectActiveData(state).events;
export const selectTasks = (state: State) => selectActiveData(state).tasks;
export const selectCategories = (state: State) =>
  selectActiveData(state).categories;
export const selectTaskColumns = (state: State) =>
  selectActiveData(state).taskColumns ?? NO_COLUMNS;
export const selectMemberships = (state: State) =>
  selectActiveData(state).memberships;
export const selectInvitations = (state: State) =>
  selectActiveData(state).invitations;
export const selectConversations = (state: State) =>
  selectActiveData(state).conversations;
export const selectMessages = (state: State) =>
  selectActiveData(state).messages;
export const selectMyRole = (state: State) =>
  selectActiveWorkspace(state)?.myRole ?? null;
export const selectIsPersonal = (state: State) =>
  selectActiveWorkspace(state)?.kind === "personal";

export function useAppActions() {
  return useAppStore((state) => state.actions);
}

export function useMembers() {
  return useAppStore(
    useShallow((state) => {
      const { memberships } = selectActiveData(state);
      return state.allMembers.filter((m) =>
        memberships.some((ms) => ms.memberId === m.id),
      );
    }),
  );
}

export function useGetMember() {
  const allMembers = useAppStore((state) => state.allMembers);
  return useCallback(
    (id: string) => allMembers.find((m) => m.id === id),
    [allMembers],
  );
}

export function useGetCategory() {
  const categories = useAppStore(selectCategories);
  return useCallback(
    (id: string) => categories.find((c) => c.id === id),
    [categories],
  );
}

export function useRoleOf() {
  const memberships = useAppStore(selectMemberships);
  return useCallback(
    (memberId: string) =>
      memberships.find((m) => m.memberId === memberId)?.role ?? null,
    [memberships],
  );
}

export function useMemberCountOf() {
  const workspaces = useAppStore((state) => state.workspaces);
  return useCallback(
    (workspaceId: string) =>
      workspaces.find((w) => w.id === workspaceId)?.memberCount ?? 0,
    [workspaces],
  );
}

export function newId(prefix: string) {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}
