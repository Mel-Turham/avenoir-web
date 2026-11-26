"use client";

import {
  Add01Icon,
  Cancel01Icon,
  FilterHorizontalIcon,
  KanbanIcon,
  LeftToRightListBulletIcon,
  Search01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { type ReactNode, useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/layout/page-header";
import { TabTransition } from "@/components/tab-transition";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CategoryDot } from "@/features/categories/components/category-dot";
import { useCan } from "@/features/workspaces/hooks/use-permissions";
import {
  TaskBoardSkeleton,
  TaskListSkeleton,
} from "@/features/tasks/components/tasks-skeleton";
import { TaskBoard } from "@/features/tasks/components/task-board";
import { TaskColumnDialog } from "@/features/tasks/components/task-column-dialog";
import { TaskDialog } from "@/features/tasks/components/task-dialog";
import { TaskList } from "@/features/tasks/components/task-list";
import {
  useTaskColumnsQuery,
  useTasksQuery,
} from "@/features/tasks/hooks/use-tasks-query";
import {
  DUE_FILTER_LABELS,
  type DueFilter,
  getStatusOrder,
  isTaskCompleted,
  matchesDue,
} from "@/features/tasks/lib/task-meta";
import type { Task, TaskPriority, TaskStatus } from "@/features/tasks/types";
import { MemberAvatar } from "@/features/team/components/member-avatar";
import { cn } from "@/lib/utils";
import { selectCategories, selectTaskColumns, selectTasks, useAppStore, useMembers } from "@/store/app-store";

const ALL = "all";

type TasksLayout = "board" | "list";
type DialogState = { open: boolean; task?: Task; status?: TaskStatus };

export function TasksView() {
  const tasks = useAppStore(selectTasks);
  const categories = useAppStore(selectCategories);
  const members = useMembers();
  const taskColumns = useAppStore(selectTaskColumns);
  const workspaceId = useAppStore((s) => s.activeWorkspaceId);
  const columnsQuery = useTaskColumnsQuery(workspaceId);
  const tasksQuery = useTasksQuery(workspaceId);
  const noBoard = taskColumns.length === 0;
  const loading =
    columnsQuery.isPending ||
    tasksQuery.isPending ||
    (noBoard && (columnsQuery.data?.length ?? 0) > 0);
  const [layout, setLayout] = useState<TasksLayout>("board");
  const [query, setQuery] = useState("");
  const [due, setDue] = useState<DueFilter>("all");
  const [assignee, setAssignee] = useState(ALL);
  const [priority, setPriority] = useState<TaskPriority | typeof ALL>(ALL);
  const [category, setCategory] = useState(ALL);
  const [dialog, setDialog] = useState<DialogState>({ open: false });
  const [columnDialogOpen, setColumnDialogOpen] = useState(false);
  const canManageBoards = useCan()("boards:manage");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filtered = tasks.filter(
    (t) =>
      t.title.toLowerCase().includes(query.trim().toLowerCase()) &&
      matchesDue(t, due) &&
      (assignee === ALL || t.assigneeId === assignee) &&
      (priority === ALL || t.priority === priority) &&
      (category === ALL || t.categoryId === category),
  );
  const byStatus = (status: TaskStatus) =>
    filtered.filter((t) => t.status === status);

  const selectFilters =
    Number(due !== "all") +
    Number(assignee !== ALL) +
    Number(priority !== ALL) +
    Number(category !== ALL);
  const activeFilters = selectFilters + Number(query.trim() !== "");
  const emptyLabel =
    activeFilters > 0
      ? "Aucune tâche ne correspond aux filtres"
      : "Aucune tâche";

  function resetFilters() {
    setQuery("");
    setDue("all");
    setAssignee(ALL);
    setPriority(ALL);
    setCategory(ALL);
  }

  const renderSelects = (selectClassName?: string) => (
    <>
      <FilterSelect
        className={selectClassName}
        label="Échéance"
        value={due}
        onChange={(v) => setDue(v as DueFilter)}
        items={DUE_FILTER_LABELS}
      />

      <FilterSelect
        className={selectClassName}
        label="Assignée"
        value={assignee}
        onChange={setAssignee}
        items={{
          [ALL]: "Toutes",
          ...Object.fromEntries(
            members.map((m) => [m.id, m.name.split(" ")[0]]),
          ),
        }}
        renderItem={(id, label) => {
          const member = members.find((m) => m.id === id);
          return member ? (
            <>
              <MemberAvatar member={member} size="sm" />
              {member.name}
            </>
          ) : (
            label
          );
        }}
      />

      <FilterSelect
        className={selectClassName}
        label="Priorité"
        value={priority}
        onChange={(v) => setPriority(v as TaskPriority | typeof ALL)}
        items={{
          [ALL]: "Toutes",
          high: "Haute",
          medium: "Moyenne",
          low: "Basse",
        }}
      />

      <FilterSelect
        className={selectClassName}
        label="Catégorie"
        value={category}
        onChange={setCategory}
        items={{
          [ALL]: "Toutes",
          ...Object.fromEntries(categories.map((c) => [c.id, c.name])),
        }}
        renderItem={(id, label) => {
          const cat = categories.find((c) => c.id === id);
          return (
            <>
              {cat && <CategoryDot color={cat.color} />}
              {label}
            </>
          );
        }}
      />
    </>
  );

  const doneCount = tasks.filter((t) => isTaskCompleted(t)).length;
  const openNew = (status?: TaskStatus) => setDialog({ open: true, status });
  const openEdit = (task: Task) => setDialog({ open: true, task });

  return (
    <div
      className={cn(
        "flex flex-col",
        layout === "board" ? "h-full" : "min-h-full",
      )}
    >
      <PageHeader
        title="Tâches"
        description={`${tasks.length - doneCount} à traiter · ${doneCount} terminée${doneCount > 1 ? "s" : ""}`}
        actions={
          <>
            {canManageBoards && (
              <Button
                variant="outline"
                onClick={() => setColumnDialogOpen(true)}
              >
                <HugeiconsIcon icon={Add01Icon} />
                <span className="hidden sm:inline">Nouveau board</span>
              </Button>
            )}
            <Button
              onClick={() => openNew()}
              disabled={noBoard}
              title={noBoard ? "Créez d’abord un board" : undefined}
            >
              <HugeiconsIcon icon={Add01Icon} />
              <span className="hidden sm:inline">Nouvelle tâche</span>
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-2 px-4 pt-4 md:px-6">
        <Tabs
          value={layout}
          onValueChange={(v) => setLayout(v as TasksLayout)}
          className="basis-full sm:basis-auto"
        >
          <TabsList className="w-full sm:w-fit">
            <TabsTrigger value="board">
              <HugeiconsIcon icon={KanbanIcon} />
              Kanban
            </TabsTrigger>
            <TabsTrigger value="list">
              <HugeiconsIcon icon={LeftToRightListBulletIcon} />
              Liste
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <span className="mx-1 hidden h-5 w-px bg-border sm:block" />

        <div className="relative min-w-0 flex-1 sm:w-60 sm:flex-none">
          <HugeiconsIcon
            icon={Search01Icon}
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher une tâche…"
            className="h-9 bg-background pl-9 shadow-xs"
          />
        </div>

        <Button
          variant="outline"
          className="sm:hidden"
          onClick={() => setFiltersOpen(true)}
        >
          <HugeiconsIcon icon={FilterHorizontalIcon} />
          Filtres
          {selectFilters > 0 && (
            <Badge className="ml-0.5 tabular-nums">{selectFilters}</Badge>
          )}
        </Button>

        <div className="hidden sm:contents">{renderSelects()}</div>

        {activeFilters > 0 && (
          <Button
            variant="ghost"
            className="hidden text-muted-foreground sm:inline-flex"
            onClick={resetFilters}
          >
            <HugeiconsIcon icon={Cancel01Icon} />
            Réinitialiser
          </Button>
        )}
      </div>

      <TabTransition
        value={layout}
        className={cn(
          "flex min-w-0 flex-1 flex-col",
          layout === "board" && "min-h-80",
        )}
      >
        {loading ? (
          layout === "board" ? (
            <TaskBoardSkeleton />
          ) : (
            <TaskListSkeleton />
          )
        ) : noBoard ? (
          <div className="flex flex-1 flex-col p-4 md:p-6">
            <EmptyState
                illustration="emptyList"
                bordered
                className="flex-1"
                title="Aucun board"
                description={
                  canManageBoards
                    ? "Les boards sont les colonnes de votre tableau, par exemple « À faire », « En cours » et « Terminé ». Créez-en un pour ajouter vos premières tâches."
                    : "Les boards sont les colonnes de votre tableau. Un administrateur de l’espace doit en créer un avant que vous puissiez ajouter des tâches."
                }
                action={
                  canManageBoards && (
                    <Button onClick={() => setColumnDialogOpen(true)}>
                      Créer un board
                    </Button>
                  )
                }
              />
          </div>
        ) : layout === "board" ? (
          <TaskBoard
            byStatus={byStatus}
            emptyLabel={emptyLabel}
            onEdit={openEdit}
          />
        ) : (
          <TaskList
            byStatus={byStatus}
            emptyLabel={emptyLabel}
            onEdit={openEdit}
          />
        )}
      </TabTransition>

      <Drawer open={filtersOpen} onOpenChange={setFiltersOpen} showSwipeHandle>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Filtres</DrawerTitle>
          </DrawerHeader>
          <div className="flex flex-col gap-2 px-4">
            {renderSelects("h-11 w-full justify-between")}
          </div>
          <DrawerFooter className="flex-row">
            <Button
              variant="outline"
              className="flex-1"
              disabled={activeFilters === 0}
              onClick={resetFilters}
            >
              Réinitialiser
            </Button>
            <DrawerClose render={<Button className="flex-1" />}>
              {filtered.length === 0
                ? "Aucune tâche"
                : `Voir ${filtered.length} tâche${filtered.length > 1 ? "s" : ""}`}
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>

      <TaskDialog
        open={dialog.open}
        task={dialog.task}
        defaultStatus={dialog.status}
        onOpenChange={(open) => setDialog((d) => ({ ...d, open }))}
      />
      <TaskColumnDialog
        open={columnDialogOpen}
        onOpenChange={setColumnDialogOpen}
      />
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  items,
  renderItem,
  className,
}: {
  className?: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  items: Record<string, string>;
  renderItem?: (value: string, label: string) => ReactNode;
}) {
  return (
    <Select items={items} value={value} onValueChange={(v) => v && onChange(v)}>
      <SelectTrigger
        className={cn(
          "border-border bg-background shadow-xs hover:bg-muted/60",
          value !== ALL && "border-primary/40 bg-primary/5",
          className,
        )}
      >
        <span className="text-muted-foreground">{label}</span>
        <SelectValue className="flex-none font-medium" />
      </SelectTrigger>
      <SelectContent>
        {Object.entries(items).map(([id, text]) => (
          <SelectItem key={id} value={id}>
            {renderItem ? renderItem(id, text) : text}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
