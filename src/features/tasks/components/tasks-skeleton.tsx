import { PageHeaderSkeleton } from "@/components/layout/page-header-skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { ROW_GRID } from "@/features/tasks/components/task-row-view";
import { cn } from "@/lib/utils";

const BOARD_COLUMNS = [
  { label: "w-16", cards: [["w-4/5", "w-3/5"], ["w-2/3"], ["w-3/4", "w-1/2"]] },
  { label: "w-20", cards: [["w-3/5"], ["w-4/5", "w-2/3"]] },
  {
    label: "w-14",
    cards: [["w-2/3", "w-1/2"], ["w-3/4"], ["w-1/2"], ["w-4/5"]],
  },
];

const LIST_SECTIONS = [
  { label: "w-16", rows: ["w-2/5", "w-1/2", "w-1/3"] },
  { label: "w-20", rows: ["w-1/2", "w-2/5"] },
  { label: "w-14", rows: ["w-1/3", "w-1/2", "w-2/5", "w-1/4"] },
];

export function TasksSkeleton() {
  return (
    <div className="flex h-full flex-col">
      <PageHeaderSkeleton />
      <div className="flex flex-wrap items-center gap-2 px-4 pt-4 md:px-6">
        <Skeleton className="h-9 w-full rounded-xl sm:w-48" />
        <span className="mx-1 hidden h-5 w-px bg-border sm:block" />
        <Skeleton className="h-9 min-w-0 flex-1 rounded-xl sm:w-60 sm:flex-none" />
        <Skeleton className="h-9 w-24 rounded-xl sm:hidden" />
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton
            // biome-ignore lint/suspicious/noArrayIndexKey: liste statique
            key={i}
            className="hidden h-9 w-32 rounded-xl sm:block"
          />
        ))}
      </div>
      <TaskBoardSkeleton />
    </div>
  );
}

export function TaskBoardSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Chargement des tâches"
      className="flex min-h-0 min-w-0 flex-1 gap-4 overflow-hidden p-4 md:px-6"
    >
      {BOARD_COLUMNS.map((column, index) => (
        <section
          // biome-ignore lint/suspicious/noArrayIndexKey: liste statique
          key={index}
          className="flex w-[85vw] max-w-[340px] shrink-0 flex-col gap-2 self-start rounded-2xl border-2 border-transparent bg-board-column p-2 sm:w-[320px] md:w-auto md:max-w-none md:min-w-[300px] md:flex-1"
        >
          <header className="flex items-center gap-2 px-1 py-0.5">
            <Skeleton className={cn("h-6 rounded-lg", column.label)} />
            <Skeleton className="h-3.5 w-4 rounded-md" />
          </header>
          <div className="flex flex-col gap-2 py-0.5">
            {column.cards.map((lines, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: liste statique
              <TaskCardSkeleton key={i} lines={lines} />
            ))}
          </div>
          <Skeleton className="h-8 w-36 rounded-xl" />
        </section>
      ))}
    </div>
  );
}

function TaskCardSkeleton({ lines }: { lines: string[] }) {
  return (
    <div className="rounded-xl bg-board-card p-3.5 shadow-[0_1px_2px_rgb(0_0_0/0.05),0_0_0_1px_rgb(0_0_0/0.05)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.06)]">
      <div className="flex items-start gap-2.5">
        <Skeleton className="mt-0.5 size-4 shrink-0 rounded-full" />
        <div className="flex flex-1 flex-col gap-2">
          {lines.map((width, i) => (
            <Skeleton
              // biome-ignore lint/suspicious/noArrayIndexKey: liste statique
              key={i}
              className={cn("h-4 rounded-md", width)}
            />
          ))}
        </div>
      </div>
      <div className="my-3 border-t border-dashed" />
      <div className="flex items-center gap-1.5">
        <Skeleton className="h-5 w-14 rounded-md" />
        <Skeleton className="h-5 w-20 rounded-md" />
        <Skeleton className="ml-auto size-5 rounded-full" />
      </div>
    </div>
  );
}

export function TaskListSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Chargement des tâches"
      className="flex flex-col gap-6 p-4 md:px-6"
    >
      {LIST_SECTIONS.map((section, index) => (
        <section
          // biome-ignore lint/suspicious/noArrayIndexKey: liste statique
          key={index}
          className="overflow-hidden rounded-2xl border bg-card shadow-xs"
        >
          <header className="flex items-center gap-2 border-b py-2.5 pr-2 pl-3">
            <Skeleton className="size-3.5 rounded-md" />
            <Skeleton className="size-4 rounded-full" />
            <Skeleton className={cn("h-4 rounded-md", section.label)} />
            <Skeleton className="h-5 w-5 rounded-md" />
          </header>
          <div className={cn(ROW_GRID, "hidden border-b px-3 py-2.5 md:grid")}>
            <Skeleton className="ml-8 h-3 w-10 rounded-md sm:ml-[6.75rem]" />
            <Skeleton className="h-3 w-12 rounded-md" />
            <Skeleton className="h-3 w-16 rounded-md" />
            <Skeleton className="h-3 w-14 rounded-md" />
            <Skeleton className="ml-auto h-3 w-12 rounded-md" />
            <span />
          </div>
          <div className="divide-y divide-border/70">
            {section.rows.map((width, i) => (
              <div
                // biome-ignore lint/suspicious/noArrayIndexKey: liste statique
                key={i}
                className={cn(ROW_GRID, "min-h-12 px-3 py-1.5")}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Skeleton className="size-4 shrink-0 rounded-full" />
                  <Skeleton className="hidden h-3 w-16 shrink-0 rounded-md sm:block" />
                  <Skeleton className={cn("h-4 rounded-md", width)} />
                </div>
                <Skeleton className="hidden h-5 w-16 rounded-md md:block" />
                <div className="hidden items-center gap-2 md:flex">
                  <Skeleton className="size-2.5 shrink-0 rounded-full" />
                  <Skeleton className="h-3.5 w-20 rounded-md" />
                </div>
                <Skeleton className="hidden h-3.5 w-24 rounded-md md:block" />
                <Skeleton className="size-6 rounded-full md:ml-auto" />
                <span className="hidden md:block" />
              </div>
            ))}
          </div>
          <div className="p-1">
            <Skeleton className="h-8 w-36 rounded-xl" />
          </div>
        </section>
      ))}
    </div>
  );
}
