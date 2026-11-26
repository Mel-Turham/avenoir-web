import { Skeleton } from "@/components/ui/skeleton";

export function PageHeaderSkeleton() {
  return (
    <div className="flex items-center gap-3 border-b px-4 py-3 md:px-6">
      <Skeleton className="-ml-1 size-7 shrink-0 rounded-xl" />
      <div className="h-5 w-px bg-border" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <Skeleton className="h-5 w-44 rounded-md" />
        <Skeleton className="h-3.5 w-32 rounded-md" />
      </div>
      <Skeleton className="h-9 w-9 shrink-0 rounded-xl sm:w-40" />
    </div>
  );
}
