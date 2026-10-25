"use client";

import { createContext, type ReactNode, useContext, useReducer } from "react";
import { createMockEvents } from "@/features/calendar/mock";
import type { CalendarEvent } from "@/features/calendar/types";
import { mockCategories } from "@/features/categories/mock";
import type { Category } from "@/features/categories/types";
import { defaultSettings } from "@/features/settings/mock";
import type { Settings } from "@/features/settings/types";
import { compareBy, type SortBy } from "@/features/tasks/lib/task-meta";
import { createMockTasks } from "@/features/tasks/mock";
import type { Task, TaskStatus } from "@/features/tasks/types";
import { mockMembers } from "@/features/team/mock";
import type { Member } from "@/features/team/types";

export type EventDraft = Partial<Omit<CalendarEvent, "id">>;

type EventDialogState =
  | { open: false }
  | { open: true; event?: CalendarEvent; draft?: EventDraft };

export type DetailTarget =
  | { type: "event"; id: string }
  | { type: "task"; id: string }
  | { type: "member"; id: string };

type State = {
  events: CalendarEvent[];
  tasks: Task[];
  categories: Category[];
  members: Member[];
  settings: Settings;
  eventDialog: EventDialogState;
  detail: DetailTarget | null;
};

type Action =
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

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "event/save":
      return { ...state, events: upsert(state.events, action.event) };
    case "event/delete":
      return {
        ...state,
        events: state.events.filter((e) => e.id !== action.id),
        detail: state.detail?.id === action.id ? null : state.detail,
      };
    case "task/save":
      return {
        ...state,
        tasks: state.tasks.some((t) => t.id === action.task.id)
          ? state.tasks.map((t) => (t.id === action.task.id ? action.task : t))
          : [action.task, ...state.tasks],
      };
    case "task/delete":
      return {
        ...state,
        tasks: state.tasks.filter((t) => t.id !== action.id),
        detail: state.detail?.id === action.id ? null : state.detail,
      };
    case "task/update":
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.id ? { ...t, ...action.patch } : t,
        ),
      };
    case "task/move": {
      const task = state.tasks.find((t) => t.id === action.id);
      if (!task) return state;
      const rest = state.tasks.filter((t) => t.id !== action.id);
      const moved = { ...task, status: action.status };
      const target = action.beforeId
        ? rest.find(
            (t) => t.id === action.beforeId && t.status === action.status,
          )
        : undefined;
      const at = target ? rest.indexOf(target) : rest.length;
      return {
        ...state,
        tasks: [...rest.slice(0, at), moved, ...rest.slice(at)],
      };
    }
    case "task/sort": {
      const sorted = state.tasks
        .filter((t) => t.status === action.status)
        .sort(compareBy(action.by));
      let cursor = 0;
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.status === action.status ? sorted[cursor++] : t,
        ),
      };
    }
    case "category/save":
      return {
        ...state,
        categories: upsert(state.categories, action.category),
      };
    case "category/delete": {
      const remaining = state.categories.filter((c) => c.id !== action.id);
      const fallback = remaining[0]?.id ?? "";
      return {
        ...state,
        categories: remaining,
        events: state.events.map((e) =>
          e.categoryId === action.id ? { ...e, categoryId: fallback } : e,
        ),
        tasks: state.tasks.map((t) =>
          t.categoryId === action.id ? { ...t, categoryId: fallback } : t,
        ),
      };
    }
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
  }
}

function init(): State {
  const now = new Date();
  return {
    events: createMockEvents(now),
    tasks: createMockTasks(now),
    categories: mockCategories,
    members: mockMembers,
    settings: defaultSettings,
    eventDialog: { open: false },
    detail: null,
  };
}

type Store = State & {
  saveEvent: (event: CalendarEvent) => void;
  deleteEvent: (id: string) => void;
  saveTask: (task: Task) => void;
  deleteTask: (id: string) => void;
  updateTask: (id: string, patch: Partial<Omit<Task, "id">>) => void;
  moveTask: (id: string, status: TaskStatus, beforeId: string | null) => void;
  sortStatus: (status: TaskStatus, by: SortBy) => void;
  saveCategory: (category: Category) => void;
  deleteCategory: (id: string) => void;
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

  const store: Store = {
    ...state,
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
    updateSettings: (settings) =>
      dispatch({ type: "settings/update", settings }),
    openNewEvent: (draft) => dispatch({ type: "eventDialog/open", draft }),
    openEditEvent: (event) => dispatch({ type: "eventDialog/open", event }),
    closeEventDialog: () => dispatch({ type: "eventDialog/close" }),
    openDetail: (target) => dispatch({ type: "detail/open", target }),
    closeDetail: () => dispatch({ type: "detail/close" }),
    getCategory: (id) => state.categories.find((c) => c.id === id),
    getMember: (id) => state.members.find((m) => m.id === id),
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
