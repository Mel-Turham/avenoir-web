import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const CHART_BARS = [
  "h-2/5",
  "h-3/4",
  "h-1/2",
  "h-full",
  "h-3/5",
  "h-1/5",
  "h-1/6",
];

const LEGEND = ["w-16", "w-20", "w-14", "w-24"];

export function KpiCardSkeleton() {
  return (
    <div className="surface-shell">
      <div className="flex min-h-28 flex-col justify-between surface-card p-3 sm:p-4">
        <div className="flex items-center gap-3">
          <Skeleton className="size-9 shrink-0 rounded-xl" />
          <Skeleton className="h-4 w-24 rounded-md" />
        </div>
        <Skeleton className="h-8 w-20 rounded-lg" />
      </div>
      <div className="px-2.5 py-2">
        <Skeleton className="h-3.5 w-32 max-w-full rounded-md" />
      </div>
    </div>
  );
}

export function KpiGridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {Array.from({ length: 4 }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: liste statique
        <KpiCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function WeekOverviewSkeleton() {
  return (
    <section className="surface-shell">
      <div className="surface-card p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-3.5 w-40 rounded-md" />
            <Skeleton className="h-10 w-32 rounded-lg" />
          </div>
          <div className="flex flex-col items-end gap-2">
            <Skeleton className="h-3.5 w-32 rounded-md" />
            <Skeleton className="h-7 w-24 rounded-lg" />
          </div>
        </div>
        <div className="mt-6 flex h-64 items-end gap-3 sm:gap-6">
          {CHART_BARS.map((height, i) => (
            <Skeleton
              // biome-ignore lint/suspicious/noArrayIndexKey: liste statique
              key={i}
              className={cn("flex-1 rounded-lg", height)}
            />
          ))}
        </div>
      </div>
      <div className="flex flex-wrap gap-x-6 gap-y-2 px-4 py-3.5">
        {LEGEND.map((width, i) => (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: liste statique
            key={i}
            className="flex items-center gap-2"
          >
            <Skeleton className="size-2.5 rounded-[3px]" />
            <Skeleton className={cn("h-3.5 rounded-md", width)} />
            <Skeleton className="h-3.5 w-8 rounded-md" />
          </div>
        ))}
      </div>
    </section>
  );
}
