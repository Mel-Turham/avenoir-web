"use client";

import { DragDropProvider } from "@dnd-kit/react";
import {
  addMinutes,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  isSameDay,
  isSameMonth,
  setHours,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import { monthPills } from "@/features/calendar/components/calendar-skeleton";
import {
  DraggableEvent,
  DraggableTask,
  DragPreviewProvider,
  useDayDrop,
  useEventDrag,
} from "@/features/calendar/components/calendar-dnd";
import { EventPill } from "@/features/calendar/components/event-chip";
import { TaskChip } from "@/features/calendar/components/task-chip";
import { ALLDAY_EVENT, TIMED_EVENT } from "@/features/calendar/lib/event-dnd";
import { dayItems, type GridItem } from "@/features/calendar/lib/events";
import type { CalendarEvent } from "@/features/calendar/types";
import { useSettings } from "@/features/settings/hooks/use-settings";
import type { Task } from "@/features/tasks/types";
import { useNow } from "@/hooks/use-now";
import { fmt } from "@/lib/date";
import { DRAG_SENSORS } from "@/lib/dnd";
import { cn } from "@/lib/utils";
import { useAppActions } from "@/store/app-store";

const MAX_VISIBLE = 3;

type MonthGridProps = {
  date: Date;
  events: CalendarEvent[];
  tasks: Task[];
  onSelectDay: (day: Date) => void;
  loading?: boolean;
};

export function MonthGrid({
  date,
  events,
  tasks,
  onSelectDay,
  loading = false,
}: MonthGridProps) {
  const settings = useSettings();
  const now = useNow();
  const { preview, onDragMove, onDragEnd } = useEventDrag();
  const weekStartsOn = settings.weekStartsOn;

  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(date), { weekStartsOn }),
    end: endOfWeek(endOfMonth(date), { weekStartsOn }),
  });
  const weekdays = days.slice(0, 7);

  return (
    <DragDropProvider
      sensors={DRAG_SENSORS}
      onDragMove={onDragMove}
      onDragEnd={onDragEnd}
    >
      <DragPreviewProvider preview={preview}>
        <div className="flex flex-1 flex-col overflow-auto p-3 md:p-4">
          <div className="flex min-w-[720px] flex-1 flex-col overflow-hidden rounded-xl border bg-card">
            <div className="grid grid-cols-7 border-b">
              {weekdays.map((day) => (
                <div
                  key={day.toISOString()}
                  className="border-r px-3 py-2 text-xs font-medium text-muted-foreground capitalize last:border-r-0"
                >
                  {fmt(day, "EEE")}
                </div>
              ))}
            </div>

            <div
              className="grid flex-1 grid-cols-7"
              style={{
                gridTemplateRows: `repeat(${days.length / 7}, minmax(8.5rem, 1fr))`,
              }}
            >
              {days.map((day, index) => (
                <MonthCell
                  key={day.toISOString()}
                  day={day}
                  items={loading ? [] : dayItems(events, tasks, day)}
                  skeletonPills={
                    loading && isSameMonth(day, date) ? monthPills(index) : 0
                  }
                  inMonth={isSameMonth(day, date)}
                  today={isSameDay(day, now)}
                  lastRow={index >= days.length - 7}
                  onSelectDay={onSelectDay}
                />
              ))}
            </div>
          </div>
        </div>
      </DragPreviewProvider>
    </DragDropProvider>
  );
}

function MonthCell({
  day,
  items,
  inMonth,
  today,
  lastRow,
  onSelectDay,
  skeletonPills,
}: {
  day: Date;
  items: GridItem[];
  skeletonPills: number;
  inMonth: boolean;
  today: boolean;
  lastRow: boolean;
  onSelectDay: (day: Date) => void;
}) {
  const { openNewEvent, openDetail } = useAppActions();
  const settings = useSettings();
  const { ref, isDropTarget } = useDayDrop(`month-${day.toISOString()}`, day, [
    TIMED_EVENT,
    ALLDAY_EVENT,
  ]);
  const hidden = items.length - MAX_VISIBLE;

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: raccourci souris, le bouton « Nouvel événement » reste accessible au clavier
    // biome-ignore lint/a11y/noStaticElementInteractions: idem
    <div
      ref={ref}
      onClick={() => {
        const start = setHours(day, 9);
        openNewEvent({
          start,
          end: addMinutes(start, settings.defaultEventMinutes),
        });
      }}
      className={cn(
        "flex min-w-0 cursor-pointer flex-col gap-1 border-r p-2 transition-colors hover:bg-muted/40 [&:nth-child(7n)]:border-r-0",
        !lastRow && "border-b",
        !inMonth && "bg-muted/60",
        isDropTarget &&
          "bg-primary/6 shadow-[inset_0_0_0_2px_var(--color-primary)]",
      )}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onSelectDay(day);
        }}
        className={cn(
          "mb-0.5 flex size-6 items-center justify-center self-start rounded-full text-xs font-semibold tabular-nums transition-colors hover:bg-muted",
          inMonth ? "text-foreground" : "text-muted-foreground",
          today && "bg-primary text-primary-foreground hover:bg-primary/90",
        )}
        aria-label={`Voir le ${fmt(day, "EEEE d MMMM")}`}
      >
        {fmt(day, "d")}
      </button>

      {skeletonPills > 0 && (
        <div className="flex flex-col gap-1">
          {Array.from({ length: skeletonPills }, (_, i) => (
            <Skeleton
              // biome-ignore lint/suspicious/noArrayIndexKey: liste statique
              key={i}
              className={cn("h-5 rounded-md", i % 2 ? "w-3/5" : "w-full")}
            />
          ))}
        </div>
      )}

      <div className={cn("flex flex-col gap-1", !inMonth && "opacity-55")}>
        {items.slice(0, MAX_VISIBLE).map((item) =>
          item.type === "task" ? (
            <DraggableTask key={item.task.id} task={item.task} fromDay={day}>
              <TaskChip task={item.task} />
            </DraggableTask>
          ) : (
            <DraggableEvent
              key={item.event.id}
              event={item.event}
              fromDay={day}
            >
              <EventPill
                event={item.event}
                onClick={() => openDetail({ type: "event", id: item.event.id })}
              />
            </DraggableEvent>
          ),
        )}
      </div>

      {hidden > 0 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelectDay(day);
          }}
          className="self-start px-1 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          {hidden} de plus…
        </button>
      )}
    </div>
  );
}
