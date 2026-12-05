"use client";

import { Delete02Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  addHours,
  addMinutes,
  isBefore,
  startOfDay,
  startOfHour,
} from "date-fns";
import { type FormEvent, useState } from "react";
import { sileo } from "sileo";
import { DatePicker } from "@/components/date-picker";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useEventActions } from "@/features/calendar/hooks/use-event-actions";
import type { CalendarEvent, EventStatus } from "@/features/calendar/types";
import { CategoryDot } from "@/features/categories/components/category-dot";
import { useSettings } from "@/features/settings/hooks/use-settings";
import { MemberAvatar } from "@/features/team/components/member-avatar";
import { useCurrentUserId } from "@/features/users/hooks/use-me";
import { TIME_SLOTS, toTimeValue, withTime } from "@/lib/date";
import {
  type EventDraft,
  newId,
  selectCategories,
  useAppActions,
  useAppStore,
  useMembers,
} from "@/store/app-store";

const STATUS_ITEMS: Record<EventStatus, string> = {
  confirmed: "Confirmé",
  tentative: "À confirmer",
  cancelled: "Annulé",
};

const TIME_ITEMS = Object.fromEntries(TIME_SLOTS.map((t) => [t, t]));

export function EventDialog() {
  const { closeEventDialog } = useAppActions();
  const eventDialog = useAppStore((s) => s.eventDialog);
  const event = eventDialog.open ? eventDialog.event : undefined;

  return (
    <Dialog
      open={eventDialog.open}
      onOpenChange={(open) => !open && closeEventDialog()}
    >
      <DialogContent className="sm:max-w-lg">
        {eventDialog.open && (
          <EventForm
            key={event?.id ?? "new"}
            event={event}
            draft={eventDialog.draft}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function initialValues(
  defaultMinutes: number,
  meId: string,
  event?: CalendarEvent,
  draft?: EventDraft,
) {
  const start =
    event?.start ?? draft?.start ?? addHours(startOfHour(new Date()), 1);
  const end = event?.end ?? draft?.end ?? addMinutes(start, defaultMinutes);
  return {
    title: event?.title ?? draft?.title ?? "",
    description: event?.description ?? "",
    location: event?.location ?? "",
    day: startOfDay(start),
    endDay: startOfDay(end),
    startTime: toTimeValue(start),
    endTime: toTimeValue(end),
    allDay: event?.allDay ?? draft?.allDay ?? false,
    categoryId: event?.categoryId ?? draft?.categoryId,
    attendeeIds:
      event?.attendeeIds ?? draft?.attendeeIds ?? (meId ? [meId] : []),
    status: event?.status ?? ("confirmed" as EventStatus),
  };
}

function EventForm({
  event,
  draft,
}: {
  event?: CalendarEvent;
  draft?: EventDraft;
}) {
  const { closeEventDialog } = useAppActions();
  const { saveEvent, deleteEvent } = useEventActions();
  const settings = useSettings();
  const meId = useCurrentUserId();
  const categories = useAppStore(selectCategories);
  const members = useMembers();
  const [values, setValues] = useState(() =>
    initialValues(settings.defaultEventMinutes, meId, event, draft),
  );
  const [error, setError] = useState<string | null>(null);

  const categoryId = values.categoryId ?? categories[0]?.id ?? "";
  const set = <K extends keyof typeof values>(
    key: K,
    value: (typeof values)[K],
  ) => setValues((v) => ({ ...v, [key]: value }));

  const categoryItems = Object.fromEntries(
    categories.map((c) => [c.id, c.name]),
  );

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const title = values.title.trim();
    if (!title) return setError("Le titre est obligatoire.");

    const start = values.allDay
      ? values.day
      : withTime(values.day, values.startTime);
    const end = values.allDay
      ? isBefore(values.endDay, values.day)
        ? values.day
        : values.endDay
      : withTime(values.day, values.endTime);

    if (!values.allDay && !isBefore(start, end)) {
      return setError("L'heure de fin doit être après l'heure de début.");
    }

    saveEvent({
      id: event?.id ?? newId("evt"),
      title,
      description: values.description.trim() || undefined,
      location: values.location.trim() || undefined,
      start,
      end,
      allDay: values.allDay,
      categoryId,
      attendeeIds: values.attendeeIds,
      status: values.status,
    });
    sileo.success({
      title: event ? "Événement modifié" : "Événement créé",
      description: title,
    });
    closeEventDialog();
  }

  function handleDelete() {
    if (!event) return;
    deleteEvent(event.id);
    sileo.show({
      title: "Événement supprimé",
      description: event.title,
    });
    closeEventDialog();
  }

  const toggleAttendee = (id: string, checked: boolean) =>
    set(
      "attendeeIds",
      checked
        ? [...values.attendeeIds, id]
        : values.attendeeIds.filter((a) => a !== id),
    );

  return (
    <form onSubmit={handleSubmit} className="grid gap-5">
      <DialogHeader>
        <DialogTitle>
          {event ? "Modifier l'événement" : "Nouvel événement"}
        </DialogTitle>
        <DialogDescription>
          {event
            ? "Modifiez les informations puis enregistrez."
            : "Ajoutez un événement à votre planning."}
        </DialogDescription>
      </DialogHeader>

      <FieldGroup className="gap-4">
        <Field>
          <FieldLabel htmlFor="event-title">Titre</FieldLabel>
          <Input
            id="event-title"
            autoFocus
            placeholder="Ex. : Réunion produit"
            value={values.title}
            onChange={(e) => {
              set("title", e.target.value);
              setError(null);
            }}
            aria-invalid={error?.includes("titre") || undefined}
          />
        </Field>

        <div className="flex items-center justify-between rounded-lg border px-3 py-2">
          <Label htmlFor="event-all-day">Toute la journée</Label>
          <Switch
            id="event-all-day"
            checked={values.allDay}
            onCheckedChange={(checked) => set("allDay", checked)}
          />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Field
            className={values.allDay ? undefined : "col-span-2 sm:col-span-1"}
          >
            <FieldLabel>{values.allDay ? "Du" : "Date"}</FieldLabel>
            <DatePicker
              value={values.day}
              onChange={(day) => {
                if (!day) return;
                set("day", day);
                if (isBefore(values.endDay, day)) set("endDay", day);
              }}
            />
          </Field>
          {values.allDay ? (
            <Field>
              <FieldLabel>Au</FieldLabel>
              <DatePicker
                value={values.endDay}
                onChange={(day) => day && set("endDay", day)}
              />
            </Field>
          ) : (
            <>
              <Field>
                <FieldLabel>Début</FieldLabel>
                <Select
                  items={TIME_ITEMS}
                  value={values.startTime}
                  onValueChange={(v) => {
                    if (v) set("startTime", v);
                    setError(null);
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="max-h-64">
                    {TIME_SLOTS.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel>Fin</FieldLabel>
                <Select
                  items={TIME_ITEMS}
                  value={values.endTime}
                  onValueChange={(v) => {
                    if (v) set("endTime", v);
                    setError(null);
                  }}
                >
                  <SelectTrigger
                    className="w-full"
                    aria-invalid={error?.includes("fin") || undefined}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="max-h-64">
                    {TIME_SLOTS.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field>
            <FieldLabel>Catégorie</FieldLabel>
            <Select
              items={categoryItems}
              value={categoryId}
              onValueChange={(v) => v && set("categoryId", v)}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    <CategoryDot color={c.color} />
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel>Statut</FieldLabel>
            <Select
              items={STATUS_ITEMS}
              value={values.status}
              onValueChange={(v) => v && set("status", v)}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(STATUS_ITEMS) as EventStatus[]).map((s) => (
                  <SelectItem key={s} value={s}>
                    {STATUS_ITEMS[s]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </div>

        <Field>
          <FieldLabel>Participants</FieldLabel>
          <Popover>
            <PopoverTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  className="h-9 w-full justify-start rounded-2xl bg-input/50 px-3 font-normal hover:bg-input/70 aria-expanded:bg-input/70 dark:hover:bg-input/70"
                />
              }
            >
              <HugeiconsIcon
                icon={UserGroupIcon}
                className="text-muted-foreground"
              />
              {values.attendeeIds.length === 0
                ? "Aucun participant"
                : `${values.attendeeIds.length} participant${values.attendeeIds.length > 1 ? "s" : ""}`}
            </PopoverTrigger>
            <PopoverContent align="start" className="w-72 gap-1 p-2">
              {members.map((m) => (
                <Label
                  key={m.id}
                  className="flex items-center gap-3 rounded-md px-2 py-1.5 font-normal hover:bg-muted"
                >
                  <Checkbox
                    checked={values.attendeeIds.includes(m.id)}
                    onCheckedChange={(checked) => toggleAttendee(m.id, checked)}
                  />
                  <MemberAvatar member={m} size="sm" />
                  <span className="flex-1 truncate">{m.name}</span>
                </Label>
              ))}
            </PopoverContent>
          </Popover>
        </Field>

        <Field>
          <FieldLabel htmlFor="event-location">Lieu</FieldLabel>
          <Input
            id="event-location"
            placeholder="Salle, adresse ou lien de visio"
            value={values.location}
            onChange={(e) => set("location", e.target.value)}
          />
        </Field>

        <Field>
          <FieldLabel htmlFor="event-description">Description</FieldLabel>
          <Textarea
            id="event-description"
            rows={3}
            placeholder="Ordre du jour, notes…"
            value={values.description}
            onChange={(e) => set("description", e.target.value)}
          />
        </Field>

        {error && <FieldError>{error}</FieldError>}
      </FieldGroup>

      <DialogFooter>
        {event && (
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            className="basis-full sm:mr-auto sm:basis-auto"
          >
            <HugeiconsIcon icon={Delete02Icon} />
            Supprimer
          </Button>
        )}
        <Button type="button" variant="outline" onClick={closeEventDialog}>
          Annuler
        </Button>
        <Button type="submit">
          {event ? "Enregistrer" : "Créer l'événement"}
        </Button>
      </DialogFooter>
    </form>
  );
}
