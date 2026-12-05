"use client";

import {
  Add01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  CheckListIcon,
  FilterHorizontalIcon,
  SidebarRight01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  addDays,
  addMonths,
  addWeeks,
  eachDayOfInterval,
  endOfWeek,
  isSameMonth,
  startOfWeek,
} from "date-fns";
import { AnimatePresence } from "motion/react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { TabTransition } from "@/components/tab-transition";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MonthGrid } from "@/features/calendar/components/month-grid";
import { TimeGrid } from "@/features/calendar/components/time-grid";
import { UpcomingPanel } from "@/features/calendar/components/upcoming-panel";
import { useEventsQuery } from "@/features/calendar/hooks/use-events-query";
import type { CalendarView as View } from "@/features/calendar/types";
import { CategoryDot } from "@/features/categories/components/category-dot";
import { useSettings } from "@/features/settings/hooks/use-settings";
import { TaskDialog } from "@/features/tasks/components/task-dialog";
import { useTasksQuery } from "@/features/tasks/hooks/use-tasks-query";
import { capitalize, fmt, isOffDay } from "@/lib/date";
import {
  selectCategories,
  selectEvents,
  selectTasks,
  useAppActions,
  useAppStore,
} from "@/store/app-store";

const VIEW_LABELS: Record<View, string> = {
  day: "Jour",
  week: "Semaine",
  month: "Mois",
};

function isView(value: string | null): value is View {
  return value === "day" || value === "week" || value === "month";
}

export function CalendarView() {
  const searchParams = useSearchParams();
  const category = searchParams.get("category");
  const view = searchParams.get("view");
  return (
    <CalendarScreen
      key={`${category}-${view}`}
      only={category}
      initialView={isView(view) ? view : undefined}
    />
  );
}

function CalendarScreen({
  only,
  initialView,
}: {
  only: string | null;
  initialView?: View;
}) {
  const { openNewEvent } = useAppActions();
  const events = useAppStore(selectEvents);
  const tasks = useAppStore(selectTasks);
  const categories = useAppStore(selectCategories);
  const settings = useSettings();
  const workspaceId = useAppStore((s) => s.activeWorkspaceId);
  const eventsQuery = useEventsQuery(workspaceId);
  const tasksQuery = useTasksQuery(workspaceId);
  const loading =
    eventsQuery.isPending ||
    tasksQuery.isPending ||
    (events.length === 0 && (eventsQuery.data?.length ?? 0) > 0);

  const [date, setDate] = useState(() => new Date());
  const [view, setView] = useState<View>(initialView ?? settings.defaultView);
  const [showPanel, setShowPanel] = useState(true);
  const [showTasks, setShowTasks] = useState(true);
  const [newTaskOpen, setNewTaskOpen] = useState(false);
  const [hidden, setHidden] = useState<Set<string>>(
    () =>
      new Set(
        only ? categories.filter((c) => c.id !== only).map((c) => c.id) : [],
      ),
  );

  const weekStartsOn = settings.weekStartsOn;
  const visibleEvents = events.filter((e) => !hidden.has(e.categoryId));
  const visibleTasks = showTasks
    ? tasks.filter((t) => t.dueDate && !hidden.has(t.categoryId))
    : [];

  const weekDays = eachDayOfInterval({
    start: startOfWeek(date, { weekStartsOn }),
    end: endOfWeek(date, { weekStartsOn }),
  }).filter((d) => settings.showWeekends || !isOffDay(d, settings.weekendDays));

  function move(direction: 1 | -1) {
    if (view === "day") setDate((d) => addDays(d, direction));
    if (view === "week") setDate((d) => addWeeks(d, direction));
    if (view === "month") setDate((d) => addMonths(d, direction));
  }

  function openDay(day: Date) {
    setDate(day);
    setView("day");
  }

  function toggleCategory(id: string, visible: boolean) {
    setHidden((prev) => {
      const next = new Set(prev);
      if (visible) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const title = capitalize(
    view === "day" ? fmt(date, "EEEE d MMMM yyyy") : fmt(date, "MMMM yyyy"),
  );
  const subtitle =
    view === "week"
      ? weekRangeLabel(weekDays[0] ?? date, weekDays.at(-1) ?? date)
      : view === "month"
        ? `${visibleEvents.filter((e) => isSameMonth(e.start, date)).length} événements ce mois-ci`
        : undefined;

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title={title}
        description={subtitle}
        actions={
          <>
            <Button variant="outline" onClick={() => setNewTaskOpen(true)}>
              <HugeiconsIcon icon={CheckListIcon} />
              <span className="hidden sm:inline">Nouvelle tâche</span>
            </Button>
            <Button onClick={() => openNewEvent()}>
              <HugeiconsIcon icon={Add01Icon} />
              <span className="hidden sm:inline">Nouvel événement</span>
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-2 border-b px-4 py-2 md:px-6">
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon"
            onClick={() => move(-1)}
            aria-label="Précédent"
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} />
          </Button>
          <Button variant="outline" onClick={() => setDate(new Date())}>
            Aujourd'hui
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => move(1)}
            aria-label="Suivant"
          >
            <HugeiconsIcon icon={ArrowRight01Icon} />
          </Button>
        </div>

        <Tabs
          value={view}
          onValueChange={(v) => setView(v as View)}
          className="order-first basis-full sm:order-none sm:basis-auto"
        >
          <TabsList className="w-full sm:w-fit">
            {(Object.keys(VIEW_LABELS) as View[]).map((v) => (
              <TabsTrigger key={v} value={v}>
                {VIEW_LABELS[v]}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="ml-auto flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="outline" aria-label="Filtrer les catégories" />
              }
            >
              <HugeiconsIcon icon={FilterHorizontalIcon} />
              <span className="hidden sm:inline">Catégories</span>
              {hidden.size > 0 && (
                <Badge variant="secondary" className="ml-0.5 tabular-nums">
                  {categories.length - hidden.size}/{categories.length}
                </Badge>
              )}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Afficher</DropdownMenuLabel>
                {categories.map((category) => (
                  <DropdownMenuCheckboxItem
                    key={category.id}
                    checked={!hidden.has(category.id)}
                    onCheckedChange={(checked) =>
                      toggleCategory(category.id, checked)
                    }
                  >
                    <CategoryDot color={category.color} />
                    {category.name}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem
                checked={showTasks}
                onCheckedChange={setShowTasks}
              >
                Tâches
              </DropdownMenuCheckboxItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => {
                  setHidden(new Set());
                  setShowTasks(true);
                }}
              >
                Tout afficher
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant="outline"
            size="icon"
            className={view === "month" ? "hidden" : "hidden xl:inline-flex"}
            aria-pressed={showPanel}
            aria-label="Afficher le panneau À venir"
            onClick={() => setShowPanel((v) => !v)}
          >
            <HugeiconsIcon icon={SidebarRight01Icon} />
          </Button>
        </div>
      </div>

      <TabTransition value={view} className="flex min-h-0 flex-1">
        {view === "month" ? (
          <MonthGrid
            date={date}
            events={visibleEvents}
            tasks={visibleTasks}
            onSelectDay={openDay}
            loading={loading}
          />
        ) : (
          <TimeGrid
            days={view === "day" ? [date] : weekDays}
            events={visibleEvents}
            tasks={visibleTasks}
            onSelectDay={openDay}
            loading={loading}
          />
        )}
        <AnimatePresence initial={false}>
          {showPanel && view !== "month" && (
            <UpcomingPanel
              date={date}
              events={visibleEvents}
              onSelectDate={setDate}
              loading={loading}
            />
          )}
        </AnimatePresence>
      </TabTransition>

      <TaskDialog
        open={newTaskOpen}
        onOpenChange={setNewTaskOpen}
        defaultDueDate={date}
      />
    </div>
  );
}

function weekRangeLabel(start: Date, end: Date) {
  return start.getMonth() === end.getMonth()
    ? `Du ${fmt(start, "d")} au ${fmt(end, "d MMMM yyyy")}`
    : `Du ${fmt(start, "d MMM")} au ${fmt(end, "d MMM yyyy")}`;
}
