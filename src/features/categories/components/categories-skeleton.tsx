import { PageHeaderSkeleton } from "@/components/layout/page-header-skeleton";
import {
  KpiGridSkeleton,
  WeekOverviewSkeleton,
} from "@/components/stats-skeletons";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const ROWS = [
  ["w-24", "w-40"],
  ["w-32", "w-28"],
  ["w-20", "w-44"],
  ["w-28", "w-36"],
  ["w-24", "w-32"],
];

const BARS = ["h-1/3", "h-2/3", "h-1/2", "h-full", "h-2/5", "h-1/6", "h-1/4"];

export type CategoriesLayout = "table" | "cards";

export function CategoriesSkeleton() {
  return (
    <div className="flex min-h-full flex-col">
      <PageHeaderSkeleton />
      <CategoriesBodySkeleton layout="table" />
    </div>
  );
}

export function CategoriesBodySkeleton({
  layout,
}: {
  layout: CategoriesLayout;
}) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Chargement des catégories"
      className="flex flex-col gap-6 p-4 md:p-6"
    >
      <KpiGridSkeleton />
      <WeekOverviewSkeleton />
      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <Skeleton className="h-9 w-full rounded-xl sm:w-72" />
          <div className="flex items-center gap-1 sm:ml-auto">
            <Skeleton className="h-9 w-full rounded-xl sm:w-56" />
            <Skeleton className="size-9 shrink-0 rounded-xl" />
          </div>
          <Skeleton className="h-9 w-20 rounded-xl md:w-52" />
        </div>
        {layout === "table" ? <TableSkeleton /> : <CardsSkeleton />}
      </section>
    </div>
  );
}

function TableSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border bg-card shadow-xs">
      <div className="overflow-x-auto">
        <div className="min-w-270">
          <div className="grid grid-cols-[minmax(0,1.6fr)_1.1fr_0.9fr_0.8fr_0.9fr_0.8fr_1.2fr_3rem] items-center gap-4 border-b py-3 pr-3 pl-5">
            {["w-16", "w-20", "w-8", "w-16", "w-12", "w-14", "w-28"].map(
              (width, i) => (
                <Skeleton
                  // biome-ignore lint/suspicious/noArrayIndexKey: liste statique
                  key={i}
                  className={cn("h-3 rounded-md", width)}
                />
              ),
            )}
            <span />
          </div>
          <div className="divide-y divide-border/70">
            {ROWS.map(([name, description], i) => (
              <div
                // biome-ignore lint/suspicious/noArrayIndexKey: liste statique
                key={i}
                className="grid grid-cols-[minmax(0,1.6fr)_1.1fr_0.9fr_0.8fr_0.9fr_0.8fr_1.2fr_3rem] items-center gap-4 py-3.5 pr-3 pl-5"
              >
                <div className="flex items-center gap-3">
                  <Skeleton className="size-8 shrink-0 rounded-[10px]" />
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <Skeleton className={cn("h-3.5 rounded-md", name)} />
                    <Skeleton
                      className={cn("h-3 max-w-full rounded-md", description)}
                    />
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Skeleton className="h-3.5 w-12 rounded-md" />
                  <div className="flex h-6 items-end gap-0.5">
                    {BARS.map((height, j) => (
                      <Skeleton
                        // biome-ignore lint/suspicious/noArrayIndexKey: liste statique
                        key={j}
                        className={cn("w-1.5 rounded-sm", height)}
                      />
                    ))}
                  </div>
                </div>
                <div className="flex w-32 items-center gap-2.5">
                  <Skeleton className="h-1.5 flex-1 rounded-full" />
                  <Skeleton className="h-3 w-7 rounded-md" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Skeleton className="h-3.5 w-10 rounded-md" />
                  <Skeleton className="h-3 w-16 rounded-md" />
                </div>
                <div className="flex w-32 flex-col gap-1.5">
                  <Skeleton className="h-3.5 w-16 rounded-md" />
                  <Skeleton className="h-1 w-full rounded-full" />
                </div>
                <div className="flex -space-x-1.5">
                  {[0, 1, 2].map((j) => (
                    <Skeleton
                      key={j}
                      className="size-6 rounded-full ring-2 ring-card"
                    />
                  ))}
                </div>
                <div className="flex flex-col gap-1.5">
                  <Skeleton className="h-3.5 w-32 rounded-md" />
                  <Skeleton className="h-3 w-20 rounded-md" />
                </div>
                <Skeleton className="ml-auto size-7 rounded-xl" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function CardsSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {ROWS.slice(0, 3).map(([name, description], i) => (
        <article
          // biome-ignore lint/suspicious/noArrayIndexKey: liste statique
          key={i}
          className="flex flex-col surface-shell"
        >
          <div className="flex flex-1 flex-col surface-card p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <Skeleton className="size-11 shrink-0 rounded-[13px]" />
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <Skeleton className={cn("h-4 rounded-md", name)} />
                <Skeleton
                  className={cn("h-3.5 max-w-full rounded-md", description)}
                />
              </div>
              <Skeleton className="size-7 shrink-0 rounded-xl" />
            </div>
            <div className="mt-5 flex items-end justify-between gap-3">
              <div className="flex flex-col gap-1.5">
                <Skeleton className="h-8 w-20 rounded-lg" />
                <Skeleton className="h-3 w-28 rounded-md" />
              </div>
              <Skeleton className="h-6 w-24 rounded-full" />
            </div>
            <div className="mt-4 grid grid-cols-7 gap-1.5">
              {BARS.map((height, j) => (
                <div
                  // biome-ignore lint/suspicious/noArrayIndexKey: liste statique
                  key={j}
                  className="flex flex-col items-center gap-1.5"
                >
                  <div className="flex h-12 w-full items-end rounded-md bg-secondary/70">
                    <Skeleton className={cn("w-full rounded-md", height)} />
                  </div>
                  <Skeleton className="h-2.5 w-2.5 rounded-sm" />
                </div>
              ))}
            </div>
            <div className="mt-4 flex gap-4">
              <Skeleton className="h-3 w-14 rounded-md" />
              <Skeleton className="h-3 w-32 rounded-md" />
              <Skeleton className="h-3 w-20 rounded-md" />
            </div>
          </div>
          <div className="flex items-center gap-3 px-2.5 pt-2.5 pb-1.5">
            <div className="flex -space-x-1.5">
              {[0, 1, 2].map((j) => (
                <Skeleton key={j} className="size-6 rounded-full" />
              ))}
            </div>
            <Skeleton className="ml-auto h-3 w-32 rounded-md" />
            <Skeleton className="size-7 shrink-0 rounded-xl" />
          </div>
        </article>
      ))}
    </div>
  );
}
