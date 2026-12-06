"use client";

import { SnapModifier } from "@dnd-kit/abstract/modifiers";
import {
  type DragEndEvent,
  type DragMoveEvent,
  useDraggable,
  useDroppable,
} from "@dnd-kit/react";
import {
  type CSSProperties,
  createContext,
  type ReactNode,
  useContext,
  useState,
} from "react";
import { sileo } from "sileo";
import { useEventActions } from "@/features/calendar/hooks/use-event-actions";
import {
  type CalendarDragData,
  type DayDropData,
  eventDragType,
  projectEventDrop,
  projectTaskDrop,
  readEventDrop,
  readTaskDrop,
  taskDragType,
} from "@/features/calendar/lib/event-dnd";
import {
  canMoveEvent,
  formatEventRange,
} from "@/features/calendar/lib/events";
import type { CalendarEvent } from "@/features/calendar/types";
import { useSettings } from "@/features/settings/hooks/use-settings";
import { useTaskActions } from "@/features/tasks/hooks/use-task-actions";
import { formatTaskTime } from "@/features/tasks/lib/task-calendar";
import type { Task } from "@/features/tasks/types";
import { capitalize, fmt } from "@/lib/date";
import { cn } from "@/lib/utils";

type DragPreview = { sourceId: string; label: string } | null;

const DragPreviewContext = createContext<DragPreview>(null);

export function useEventDrag(options: { hourHeight?: number } = {}) {
  const { saveEvent } = useEventActions();
  const { updateTask } = useTaskActions();
  const settings = useSettings();
  const [preview, setPreview] = useState<DragPreview>(null);

  const describe = (event: CalendarEvent) =>
    `${capitalize(fmt(event.start, "EEE d MMM"))} · ${formatEventRange(event, settings.timeFormat)}`;

  function describeTask(task: Task) {
    const day = task.dueDate ? capitalize(fmt(task.dueDate, "EEE d MMM")) : "";
    const time = formatTaskTime(task, settings.timeFormat);
    return time ? `${day} · ${time}` : day;
  }

  function onDragMove(dragEvent: DragMoveEvent) {
    const sourceId = String(dragEvent.operation.source?.id ?? "");
    const event = projectEventDrop(dragEvent.operation, options);
    const task = projectTaskDrop(dragEvent.operation, options);
    const label = event ? describe(event) : task ? describeTask(task) : null;
    if (!label) return setPreview(null);
    if (preview?.sourceId === sourceId && preview.label === label) return;
    setPreview({ sourceId, label });
  }

  function onDragEnd(dragEvent: DragEndEvent) {
    setPreview(null);
    const task = readTaskDrop(dragEvent, options);
    if (task) {
      updateTask(task.id, { dueDate: task.dueDate, dueTime: task.dueTime });
      sileo.success({
        title: "Tâche déplacée",
        description: `${task.title} · ${describeTask(task).toLowerCase()}`,
      });
      return;
    }
    const moved = readEventDrop(dragEvent, options);
    if (!moved) return;
    saveEvent(moved);
    sileo.success({
      title: "Événement déplacé",
      description: `${moved.title} · ${describe(moved).toLowerCase()}`,
    });
  }

  return { preview, onDragMove, onDragEnd };
}

export function DragPreviewProvider({
  preview,
  children,
}: {
  preview: DragPreview;
  children: ReactNode;
}) {
  return (
    <DragPreviewContext.Provider value={preview}>
      {children}
    </DragPreviewContext.Provider>
  );
}

type DraggableProps = {
  fromDay: Date;
  disabled?: boolean;
  snapY?: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
};

function DraggableItem({
  id,
  type,
  data,
  snapY,
  disabled = false,
  className,
  style,
  children,
}: Omit<DraggableProps, "fromDay"> & {
  id: string;
  type: string;
  data: CalendarDragData;
}) {
  const preview = useContext(DragPreviewContext);
  const { ref, isDragging } = useDraggable<CalendarDragData>({
    id,
    type,
    data,
    disabled,
    modifiers: snapY
      ? [SnapModifier.configure({ size: { x: 1, y: snapY } })]
      : undefined,
  });
  const label = isDragging && preview?.sourceId === id ? preview.label : null;

  return (
    <div
      ref={ref}
      style={style}
      className={cn(
        "relative touch-manipulation",
        !disabled && "cursor-grab active:cursor-grabbing",
        isDragging &&
          "z-50 drop-shadow-[0_16px_28px_rgb(0_0_0/0.22)] [&>*]:ring-2 [&>*]:ring-primary",
        className,
      )}
    >
      {label && (
        <span className="pointer-events-none absolute -top-8 left-0 z-10 rounded-lg bg-foreground px-2 py-1 text-xs font-medium whitespace-nowrap text-background tabular-nums shadow-lg">
          {label}
        </span>
      )}
      {children}
    </div>
  );
}

export function DraggableEvent({
  event,
  fromDay,
  ...props
}: DraggableProps & { event: CalendarEvent }) {
  return (
    <DraggableItem
      id={`${event.id}@${fromDay.toISOString()}`}
      type={eventDragType(event)}
      data={{ event, fromDay }}
      disabled={!canMoveEvent(event)}
      {...props}
    />
  );
}

export function DraggableTask({
  task,
  fromDay,
  ...props
}: DraggableProps & { task: Task }) {
  return (
    <DraggableItem
      id={`${task.id}@${fromDay.toISOString()}`}
      type={taskDragType(task)}
      data={{ task, fromDay }}
      {...props}
    />
  );
}

export function useDayDrop(id: string, day: Date, accept: string | string[]) {
  return useDroppable<DayDropData>({
    id,
    type: "day",
    accept,
    data: { day },
  });
}
