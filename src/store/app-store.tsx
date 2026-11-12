"use client";

import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useReducer,
} from "react";
import type { CalendarEvent } from "@/features/calendar/types";
import type { Category } from "@/features/categories/types";
import { defaultSettings } from "@/features/settings/mock";
import type { Settings } from "@/features/settings/types";
import { compareBy, type SortBy } from "@/features/tasks/lib/task-meta";
import type { Task, TaskColumn, TaskStatus } from "@/features/tasks/types";
import { DEFAULT_TASK_COLUMNS } from "@/features/tasks/types";
import { mockMembers } from "@/features/team/mock";
import type { Member } from "@/features/team/types";
import {
  createEmptyWorkspaceData,
  createMockWorkspaceData,
  DEFAULT_WORKSPACE_ID,
  mockWorkspaces,
} from "@/features/workspaces/mock";
import type { Workspace, WorkspaceData } from "@/features/workspaces/types";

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
  | { type: "taskColumn/move"; id: string; beforeId: string | null };

type Action =
  | WorkspaceAction
  | { type: "workspace/save"; workspace: Workspace }
  | { type: "workspace/delete"; id: string }
  | { type: "workspace/switch"; id: string }
  | { type: "settings/update"; settings: Settings }
  | { type: "eventDialog/open"; event?: CalendarEvent; draft?: EventDraft }
  | { type: "eventDialog/close" }
  | { type: "detail/open"; target: DetailTarget }
  | { type: "detail/close" };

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
      const deleted =
        action.type === "event/delete" || action.type === "task/delete";
      return {
        ...state,
        workspaceData: {
          ...state.workspaceData,
          [state.activeWorkspaceId]: workspaceReducer(
            state.workspaceData[state.activeWorkspaceId],
            action,
          ),
        },
        detail: deleted && state.detail?.id === action.id ? null : state.detail,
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
  return {
    workspaces: mockWorkspaces,
    activeWorkspaceId: readActiveWorkspaceId(),
    workspaceData: createMockWorkspaceData(new Date()),
    allMembers: mockMembers,
    settings: defaultSettings,
    eventDialog: { open: false },
    detail: null,
  };
}

type Store = Omit<State, "workspaceData" | "allMembers"> & {
  activeWorkspace: Workspace;
  events: CalendarEvent[];
  tasks: Task[];
  categories: Category[];
  taskColumns: TaskColumn[];
  members: Member[];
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
  openNewEvent: (draft?: EventDraft) => void;
  openEditEvent: (event: CalendarEvent) => void;
  closeEventDialog: () => void;
  openDetail: (target: DetailTarget) => void;
  closeDetail: () => void;
  getCategory: (id: string) => Category | undefined;
  getMember: (id: string) => Member | undefined;
};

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
    members: allMembers.filter((m) => active.memberIds.includes(m.id)),
    saveWorkspace: (workspace) =>
      dispatch({ type: "workspace/save", workspace }),
    deleteWorkspace: (id) => dispatch({ type: "workspace/delete", id }),
    switchWorkspace: (id) => dispatch({ type: "workspace/switch", id }),
    memberCountOf: (id) => workspaceData[id]?.memberIds.length ?? 0,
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
