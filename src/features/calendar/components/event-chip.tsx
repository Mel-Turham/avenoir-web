"use client";

import { UserAvatar } from "@/components/user-avatar";
import { formatEventRange } from "@/features/calendar/lib/events";
import type { CalendarEvent } from "@/features/calendar/types";
import type { Member } from "@/features/team/types";
import { COLORS } from "@/lib/colors";
import { formatTime } from "@/lib/date";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";

const MAX_PEOPLE = 2;

function useEventColor(event: CalendarEvent) {
  const { getCategory } = useAppStore();
  const category = getCategory(event.categoryId);
  return { category, color: COLORS[category?.color ?? "gray"] };
}

export function EventBlock({
  event,
  height,
  onClick,
}: {
  event: CalendarEvent;
  height: number;
  onClick: () => void;
}) {
  const { settings, members } = useAppStore();
  const { color } = useEventColor(event);
  const attendees = members.filter((m) => event.attendeeIds.includes(m.id));
  const range = formatEventRange(event, settings.timeFormat);
  const tentative = event.status === "tentative";

  const compact = height < 52;
  const room = height - 16 - 16;
  const showPeople = attendees.length > 0 && room >= 18 + 6 + 20 + 6;
  const roomForTitle = room - (showPeople ? 26 : 0) - 6;
  const titleLines = roomForTitle >= 36 ? 2 : 1;
  const showTag = tentative && roomForTitle - titleLines * 18 >= 26;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      title={`${event.title} · ${range}`}
      className={cn(
        "@container flex h-full w-full flex-col gap-1.5 overflow-hidden rounded-xl text-left text-foreground transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        compact ? "justify-center px-2 py-1" : "px-2.5 py-2",
        color.card,
        tentative && "outline-1 outline-current/25 outline-dashed",
        event.status === "cancelled" && "opacity-50",
      )}
    >
      {compact ? (
        <span className="truncate text-xs">
          <span
            className={cn(
              "font-medium",
              event.status === "cancelled" && "line-through",
            )}
          >
            {event.title}
          </span>
          <span className="text-muted-foreground">
            {" "}
            {formatTime(event.start, settings.timeFormat)}
          </span>
        </span>
      ) : (
        <>
          <span
            className={cn(
              "text-[13px] leading-[18px] font-medium",
              titleLines === 2 ? "line-clamp-2" : "truncate",
              event.status === "cancelled" && "line-through",
            )}
          >
            {event.title}
          </span>

          {showPeople && <PeopleRow people={attendees} />}

          {showTag && (
            <span className="self-start rounded-md bg-system-pink/10 px-1.5 py-0.5 text-[11px] font-medium text-system-pink-text">
              À confirmer
            </span>
          )}

          <span className="mt-auto truncate text-xs text-muted-foreground tabular-nums">
            {range}
          </span>
        </>
      )}
    </button>
  );
}

function PeopleRow({ people }: { people: Member[] }) {
  const rest = people.length - MAX_PEOPLE;
  return (
    <span className="flex min-w-0 shrink-0 items-center gap-1 overflow-hidden @[10rem]:gap-2.5">
      {people.slice(0, MAX_PEOPLE).map((person) => (
        <span key={person.id} className="flex min-w-0 items-center gap-1">
          <UserAvatar seed={person.id} name={person.name} size="xs" />
          <span className="hidden truncate text-xs @[10rem]:inline">
            {person.name.split(" ")[0]}
          </span>
        </span>
      ))}
      {rest > 0 && (
        <span className="shrink-0 text-xs text-muted-foreground">+{rest}</span>
      )}
    </span>
  );
}

export function EventPill({
  event,
  onClick,
}: {
  event: CalendarEvent;
  onClick: () => void;
}) {
  const { settings } = useAppStore();
  const { color } = useEventColor(event);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      title={event.title}
      className={cn(
        "flex w-full min-w-0 items-center gap-1.5 rounded-md border px-1.5 py-[3px] text-left text-xs transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        color.pill,
        event.status === "tentative" && "border-dashed",
        event.status === "cancelled" && "line-through opacity-50",
      )}
    >
      {event.allDay && (
        <span className={cn("size-1.5 shrink-0 rounded-full", color.dot)} />
      )}
      <span className="truncate font-semibold">{event.title}</span>
      {!event.allDay && (
        <span className="ml-auto shrink-0 opacity-80 tabular-nums">
          {formatTime(event.start, settings.timeFormat)}
        </span>
      )}
    </button>
  );
}
