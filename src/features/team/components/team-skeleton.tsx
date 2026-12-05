import { PageHeaderSkeleton } from "@/components/layout/page-header-skeleton";
import { KpiGridSkeleton } from "@/components/stats-skeletons";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const MEMBERS = [
  ["w-28", "w-24"],
  ["w-32", "w-20"],
  ["w-24", "w-28"],
  ["w-36", "w-24"],
  ["w-28", "w-32"],
  ["w-20", "w-24"],
];

const BARS = ["h-1/2", "h-3/4", "h-1/3", "h-full", "h-2/3", "h-1/6", "h-1/12"];

const TABLE_GRID =
  "grid grid-cols-[1.5rem_minmax(0,1.6fr)_1fr_1.2fr_1.2fr_0.8fr_0.8fr_1.3fr_2rem] items-center gap-4";

export type TeamLayout = "cards" | "table";

export function TeamSkeleton() {
  return (
    <div className="flex min-h-full flex-col">
      <PageHeaderSkeleton />
      <TeamBodySkeleton layout="cards" />
    </div>
  );
}

export function TeamBodySkeleton({ layout }: { layout: TeamLayout }) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Chargement des membres"
      className="flex flex-col gap-6 p-4 md:p-6"
    >
      <KpiGridSkeleton />
      <div className="flex flex-wrap items-center gap-2">
        <Skeleton className="h-9 w-full rounded-xl sm:w-96" />
        <Skeleton className="h-9 w-full rounded-xl sm:ml-auto sm:w-64" />
        <Skeleton className="h-9 flex-1 rounded-xl sm:w-48 sm:flex-none" />
        <Skeleton className="h-9 w-20 rounded-xl md:w-44" />
      </div>
      {layout === "cards" ? <CardsSkeleton /> : <TableSkeleton />}
    </div>
  );
}

function CardsSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
      {MEMBERS.map(([name, role], i) => (
        <article
          // biome-ignore lint/suspicious/noArrayIndexKey: liste statique
          key={i}
          className="flex flex-col surface-shell"
        >
          <div className="flex flex-1 flex-col overflow-hidden surface-card">
            <div className="h-20 bg-muted/60" />
            <div className="-mt-10 flex flex-1 flex-col px-5 pb-5">
              <Skeleton className="size-16 rounded-full ring-4 ring-card" />
              <div className="mt-3 flex items-center gap-2">
                <Skeleton className={cn("h-5 rounded-md", name)} />
                <Skeleton className="h-5 w-14 rounded-full" />
              </div>
              <Skeleton className={cn("mt-1.5 h-3.5 rounded-md", role)} />
              <div className="mt-3 flex gap-1.5">
                <Skeleton className="h-6 w-24 rounded-full" />
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
              <div className="mt-5 flex items-center gap-5">
                <Skeleton className="size-16 shrink-0 rounded-full" />
                <div className="grid flex-1 grid-cols-3 gap-2">
                  {[0, 1, 2].map((j) => (
                    <div key={j} className="flex flex-col gap-1.5">
                      <Skeleton className="h-2.5 w-full rounded-md" />
                      <Skeleton className="h-4 w-8 rounded-md" />
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-5 flex h-24 items-end gap-1.5">
                {BARS.map((height, j) => (
                  <div
                    // biome-ignore lint/suspicious/noArrayIndexKey: liste statique
                    key={j}
                    className="flex h-full flex-1 flex-col justify-end gap-1.5"
                  >
                    <Skeleton
                      className={cn(
                        "w-full rounded-md",
                        BARS[(j + i) % BARS.length] ?? height,
                      )}
                    />
                    <Skeleton className="mx-auto h-2.5 w-3 rounded-sm" />
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 px-2.5 pt-2.5 pb-1.5">
            <Skeleton className="h-3 w-20 rounded-md" />
            <Skeleton className="h-3 w-16 rounded-md" />
            <Skeleton className="ml-auto size-7 shrink-0 rounded-xl" />
          </div>
        </article>
      ))}
    </div>
  );
}

function TableSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border bg-card shadow-xs">
      <div className="overflow-x-auto">
        <div className="min-w-[1080px]">
          <div className={cn(TABLE_GRID, "border-b py-3 pr-4 pl-5")}>
            <Skeleton className="size-4 rounded-md" />
            {["w-16", "w-12", "w-14", "w-20", "w-12", "w-12", "w-28"].map(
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
            {MEMBERS.map(([name, role], i) => (
              <div
                // biome-ignore lint/suspicious/noArrayIndexKey: liste statique
                key={i}
                className={cn(TABLE_GRID, "py-4 pr-4 pl-5")}
              >
                <Skeleton className="size-4 rounded-md" />
                <div className="flex items-center gap-3">
                  <Skeleton className="size-10 shrink-0 rounded-full" />
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <Skeleton className={cn("h-3.5 rounded-md", name)} />
                    <Skeleton className={cn("h-3 rounded-md", role)} />
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <Skeleton className="h-5 w-24 rounded-full" />
                  <Skeleton className="h-3 w-20 rounded-md" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Skeleton className="h-3.5 w-36 max-w-full rounded-md" />
                  <Skeleton className="h-3 w-24 rounded-md" />
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex h-7 items-end gap-0.5">
                    {BARS.map((height, j) => (
                      <Skeleton
                        // biome-ignore lint/suspicious/noArrayIndexKey: liste statique
                        key={j}
                        className={cn("w-1.5 rounded-sm", height)}
                      />
                    ))}
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Skeleton className="h-3.5 w-10 rounded-md" />
                    <Skeleton className="h-3 w-14 rounded-md" />
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <Skeleton className="size-[34px] shrink-0 rounded-full" />
                  <Skeleton className="h-3.5 w-8 rounded-md" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Skeleton className="h-3.5 w-10 rounded-md" />
                  <Skeleton className="h-1 w-20 rounded-full" />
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
