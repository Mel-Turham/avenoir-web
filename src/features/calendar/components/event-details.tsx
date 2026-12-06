"use client";

import {
  Calendar03Icon,
  Clock01Icon,
  Delete02Icon,
  LinkSquare02Icon,
  Location01Icon,
  Notification01Icon,
  PencilEdit01Icon,
  Tag01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { sileo } from "sileo";
import {
  DetailBody,
  DetailFooter,
  DetailRow,
  DetailRows,
  DetailSection,
} from "@/components/detail-parts";
import { Button } from "@/components/ui/button";
import {
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { GoogleCalendar } from "@/components/ui/svgs/googleCalendar";
import { MicrosoftOutlook } from "@/components/ui/svgs/microsoftOutlook";
import { useEventActions } from "@/features/calendar/hooks/use-event-actions";
import {
  eventMinutes,
  formatEventRange,
  IMPORTED_SOURCE_LABEL,
  importedSource,
} from "@/features/calendar/lib/events";
import type { EventStatus } from "@/features/calendar/types";
import { CategoryDot } from "@/features/categories/components/category-dot";
import { useSettings } from "@/features/settings/hooks/use-settings";
import {
  MemberAvatar,
  STATUS_DOT,
} from "@/features/team/components/member-avatar";
import { COLORS } from "@/lib/colors";
import { capitalize, fmt, formatDuration } from "@/lib/date";
import { cn } from "@/lib/utils";
import {
  selectEvents,
  useAppActions,
  useAppStore,
  useGetCategory,
  useMembers,
} from "@/store/app-store";

const STATUS_BADGE: Record<EventStatus, { label: string; className: string }> =
  {
    confirmed: {
      label: "Confirmé",
      className: "bg-system-green/12 text-system-green-text",
    },
    tentative: {
      label: "À confirmer",
      className: "bg-system-orange/14 text-system-orange-text",
    },
    cancelled: {
      label: "Annulé",
      className: "bg-system-red/12 text-system-red-text",
    },
  };

export function EventDetails({ id }: { id: string }) {
  const { openEditEvent, openDetail, closeDetail } = useAppActions();
  const { deleteEvent } = useEventActions();
  const events = useAppStore(selectEvents);
  const members = useMembers();
  const settings = useSettings();
  const getCategory = useGetCategory();
  const event = events.find((e) => e.id === id);
  if (!event) return null;

  const category = getCategory(event.categoryId);
  const color = COLORS[category?.color ?? "gray"];
  const attendees = members.filter((m) => event.attendeeIds.includes(m.id));
  const status = STATUS_BADGE[event.status];
  const minutes = eventMinutes(event);
  const source = importedSource(event);
  const sameDay =
    fmt(event.start, "yyyy-MM-dd") === fmt(event.end, "yyyy-MM-dd");

  return (
    <>
      <DrawerHeader className="gap-3 px-6 pt-5 pb-5 md:gap-3">
        <div className="flex items-center gap-2 pr-10">
          {category && (
            <span
              className={cn(
                "flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
                color.soft,
                color.text,
              )}
            >
              <CategoryDot color={category.color} />
              {category.name}
            </span>
          )}
          <span
            className={cn(
              "rounded-full px-2.5 py-1 text-xs font-medium",
              status.className,
            )}
          >
            {status.label}
          </span>
        </div>
        <DrawerTitle className="text-xl leading-snug font-semibold tracking-tight">
          {event.title}
        </DrawerTitle>
        <DrawerDescription>
          {capitalize(fmt(event.start, "EEEE d MMMM"))}
          {" · "}
          {formatEventRange(event, settings.timeFormat)}
        </DrawerDescription>
      </DrawerHeader>

      <DetailBody>
        <DetailRows>
          <DetailRow icon={Calendar03Icon} label="Date">
            {event.allDay && !sameDay
              ? `Du ${fmt(event.start, "d MMM")} au ${fmt(event.end, "d MMM yyyy")}`
              : capitalize(fmt(event.start, "EEEE d MMMM yyyy"))}
          </DetailRow>
          <DetailRow icon={Clock01Icon} label="Horaire">
            {formatEventRange(event, settings.timeFormat)}
            {minutes > 0 && (
              <span className="text-muted-foreground">
                {" "}
                · {formatDuration(minutes)}
              </span>
            )}
          </DetailRow>
          <DetailRow icon={Location01Icon} label="Lieu">
            {event.location ?? (
              <span className="text-muted-foreground">Aucun lieu</span>
            )}
          </DetailRow>
          <DetailRow icon={Tag01Icon} label="Catégorie">
            {category?.name ?? "Sans catégorie"}
          </DetailRow>
          <DetailRow icon={Notification01Icon} label="Rappel">
            {settings.reminderMinutes > 0
              ? `${settings.reminderMinutes} min avant`
              : "Aucun rappel"}
          </DetailRow>
        </DetailRows>

        <DetailSection title={`Participants · ${attendees.length}`}>
          {attendees.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucun participant.</p>
          ) : (
            <ul className="divide-y overflow-hidden rounded-xl border bg-card">
              {attendees.map((member) => (
                <li key={member.id}>
                  <button
                    type="button"
                    onClick={() =>
                      openDetail({ type: "member", id: member.id })
                    }
                    className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-muted/60"
                  >
                    <span className="relative">
                      <MemberAvatar member={member} size="sm" />
                      <span
                        className={cn(
                          "absolute right-[14.6%] bottom-[14.6%] translate-x-1/2 translate-y-1/2 size-2 rounded-full ring-2 ring-card",
                          STATUS_DOT[member.status],
                        )}
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">
                        {member.name}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {member.role}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </DetailSection>

        {event.description && (
          <DetailSection title="Description">
            <p className="text-sm leading-relaxed whitespace-pre-line">
              {event.description}
            </p>
          </DetailSection>
        )}
      </DetailBody>

      {source && (
        <DetailFooter>
          <span className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
            {source === "google" ? (
              <GoogleCalendar className="size-4 shrink-0" />
            ) : (
              <MicrosoftOutlook className="size-4 shrink-0" />
            )}
            Importé de {IMPORTED_SOURCE_LABEL[source]}
          </span>
          {event.externalUrl && (
            <Button
              variant="outline"
              className="ml-auto"
              nativeButton={false}
              render={
                <a
                  href={event.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                />
              }
            >
              <HugeiconsIcon icon={LinkSquare02Icon} />
              Ouvrir dans {source === "google" ? "Google" : "Outlook"}
            </Button>
          )}
        </DetailFooter>
      )}

      {event.canEdit !== false && (
        <DetailFooter>
          <Button
            variant="ghost"
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={() => {
              deleteEvent(event.id);
              sileo.show({
                title: "Événement supprimé",
                description: event.title,
              });
            }}
          >
            <HugeiconsIcon icon={Delete02Icon} />
            Supprimer
          </Button>
          <Button
            className="ml-auto"
            onClick={() => {
              closeDetail();
              openEditEvent(event);
            }}
          >
            <HugeiconsIcon icon={PencilEdit01Icon} />
            Modifier
          </Button>
        </DetailFooter>
      )}
    </>
  );
}
