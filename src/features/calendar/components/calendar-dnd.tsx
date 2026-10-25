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
import { toast } from "sonner";
import {
  type DayDropData,
  type EventDragData,
  eventDragType,
  projectEventDrop,
  readEventDrop,
} from "@/features/calendar/lib/event-dnd";
import { formatEventRange } from "@/features/calendar/lib/events";
import type { CalendarEvent } from "@/features/calendar/types";
import { capitalize, fmt } from "@/lib/date";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";

type DragPreview = { sourceId: string; label: string } | null;

const DragPreviewContext = createContext<DragPreview>(null);

export function useEventDrag(options: { hourHeight?: number } = {}) {
  const { saveEvent, settings } = useAppStore();
  const [preview, setPreview] = useState<DragPreview>(null);

  const describe = (event: CalendarEvent) =>
    `${capitalize(fmt(event.start, "EEE d MMM"))} · ${formatEventRange(event, settings.timeFormat)}`;

  function onDragMove(dragEvent: DragMoveEvent) {
    const sourceId = String(dragEvent.operation.source?.id ?? "");
    const moved = projectEventDrop(dragEvent.operation, options);
    const label = moved ? describe(moved) : null;
    if (!label) return setPreview(null);
    if (preview?.sourceId === sourceId && preview.label === label) return;
    setPreview({ sourceId, label });
  }

  function onDragEnd(dragEvent: DragEndEvent) {
    setPreview(null);
    const moved = readEventDrop(dragEvent, options);
    if (!moved) return;
    saveEvent(moved);
    toast.success("Événement déplacé", {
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

export function DraggableEvent({
  event,
  fromDay,
  snapY,
  className,
  style,
  children,
}: {
  event: CalendarEvent;
  fromDay: Date;
  snapY?: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const id = `${event.id}@${fromDay.toISOString()}`;
  const preview = useContext(DragPreviewContext);
  const { ref, isDragging } = useDraggable<EventDragData>({
    id,
    type: eventDragType(event),
    data: { event, fromDay },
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
        "relative cursor-grab touch-manipulation active:cursor-grabbing",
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

export function useDayDrop(id: string, day: Date, accept: string | string[]) {
  return useDroppable<DayDropData>({
    id,
    type: "day",
    accept,
    data: { day },
  });
}
