import { PageHeaderSkeleton } from "@/components/layout/page-header-skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const DAY_BLOCKS: [number, number][][] = [
  [
    [1, 1],
    [4, 1.5],
  ],
  [[2, 2]],
  [
    [0.5, 1],
    [3, 1],
    [6, 1.5],
  ],
  [[1.5, 1.5]],
  [
    [0, 1],
    [4.5, 2],
  ],
  [],
  [[2.5, 1]],
];

const MONTH_PILLS = [
  2, 0, 1, 3, 0, 1, 2, 1, 0, 2, 1, 0, 3, 1, 0, 2, 1, 1, 0, 2, 0,
];

const SKELETON_HOURS = Array.from({ length: 12 }, (_, h) => h);

export function dayBlocks(index: number) {
  return DAY_BLOCKS[index % DAY_BLOCKS.length] ?? [];
}

export function monthPills(index: number) {
  return MONTH_PILLS[index % MONTH_PILLS.length] ?? 0;
}

export function EventBlockSkeleton({
  className,
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-x-0.5 flex flex-col gap-1.5 overflow-hidden rounded-lg border border-foreground/5 bg-card p-2",
        className,
      )}
      style={style}
    >
      <Skeleton className="h-3 w-4/5 rounded-md" />
      <Skeleton className="h-2.5 w-1/2 rounded-md" />
    </div>
  );
}

export function UpcomingListSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-4">
      {[3, 2].map((count) => (
        <section key={count} className="flex flex-col gap-2">
          <Skeleton className="h-3 w-20 rounded-md" />
          {Array.from({ length: count }, (_, i) => (
            <div
              // biome-ignore lint/suspicious/noArrayIndexKey: liste statique
              key={i}
              className="flex gap-2.5 py-1"
            >
              <Skeleton className="mt-1 size-2 shrink-0 rounded-full" />
              <div className="flex flex-1 flex-col gap-1.5">
                <Skeleton className="h-3.5 w-4/5 rounded-md" />
                <Skeleton className="h-3 w-1/2 rounded-md" />
              </div>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}

export function CalendarSkeleton() {
  return (
    <div className="flex h-full flex-col">
      <PageHeaderSkeleton />
      <div className="flex flex-wrap items-center gap-2 border-b px-4 py-2 md:px-6">
        <div className="flex items-center gap-1">
          <Skeleton className="size-9 rounded-xl" />
          <Skeleton className="h-9 w-24 rounded-xl" />
          <Skeleton className="size-9 rounded-xl" />
        </div>
        <Skeleton className="order-first h-9 basis-full rounded-xl sm:order-none sm:w-52 sm:basis-auto" />
        <div className="ml-auto flex items-center gap-2">
          <Skeleton className="h-9 w-9 rounded-xl sm:w-32" />
          <Skeleton className="hidden size-9 rounded-xl xl:block" />
        </div>
      </div>

      <div
        role="status"
        aria-busy="true"
        aria-label="Chargement du calendrier"
        className="flex min-h-0 flex-1"
      >
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <div className="flex border-b">
            <div className="w-12 shrink-0 md:w-16" />
            {DAY_BLOCKS.map((_, day) => (
              <div
                // biome-ignore lint/suspicious/noArrayIndexKey: liste statique
                key={day}
                className="flex min-w-0 flex-1 basis-0 items-center gap-2 border-l px-2 py-2 md:px-3"
              >
                <Skeleton className="size-8 shrink-0 rounded-full" />
                <div className="hidden min-w-0 flex-1 flex-col gap-1.5 sm:flex">
                  <Skeleton className="h-3 w-8 rounded-md" />
                  <Skeleton className="h-2.5 w-10 rounded-md" />
                </div>
              </div>
            ))}
          </div>
          <div className="flex border-b">
            <div className="flex w-12 shrink-0 justify-end px-1.5 py-2 md:w-16 md:px-2">
              <Skeleton className="h-2.5 w-8 rounded-md" />
            </div>
            {DAY_BLOCKS.map((_, day) => (
              <div
                // biome-ignore lint/suspicious/noArrayIndexKey: liste statique
                key={day}
                className="h-9 min-w-0 flex-1 basis-0 border-l"
              />
            ))}
          </div>
          <div className="relative flex flex-1 overflow-hidden">
            <div className="w-12 shrink-0 md:w-16">
              {SKELETON_HOURS.map((h) => (
                <div key={h} className="relative h-16">
                  {h > 0 && (
                    <Skeleton className="absolute -top-1.5 right-1.5 h-2.5 w-7 rounded-md md:right-2" />
                  )}
                </div>
              ))}
            </div>
            {DAY_BLOCKS.map((blocks, day) => (
              <div
                // biome-ignore lint/suspicious/noArrayIndexKey: liste statique
                key={day}
                className={cn(
                  "relative min-w-0 flex-1 basis-0 border-l",
                  day >= 5 && "bg-muted/40",
                )}
              >
                {SKELETON_HOURS.map((h) => (
                  <div
                    key={h}
                    className="pointer-events-none absolute inset-x-0 border-t border-border/70"
                    style={{ top: h * 64 }}
                  />
                ))}
                {blocks.map(([start, duration]) => (
                  <EventBlockSkeleton
                    key={start}
                    style={{
                      top: (start + 1) * 64 + 2,
                      height: duration * 64 - 4,
                    }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="hidden w-64 shrink-0 flex-col gap-4 border-l xl:flex">
          <div className="border-b p-3">
            <div className="mb-3 flex items-center justify-between">
              <Skeleton className="size-7 rounded-lg" />
              <Skeleton className="h-4 w-24 rounded-md" />
              <Skeleton className="size-7 rounded-lg" />
            </div>
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: 35 }, (_, i) => (
                <Skeleton
                  // biome-ignore lint/suspicious/noArrayIndexKey: liste statique
                  key={i}
                  className="mx-auto size-7 rounded-lg"
                />
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-4 px-3">
            <Skeleton className="h-4 w-16 rounded-md" />
            <UpcomingListSkeleton />
          </div>
        </div>
      </div>
    </div>
  );
}
