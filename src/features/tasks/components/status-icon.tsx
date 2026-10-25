import type { TaskStatus } from "@/features/tasks/types";
import { cn } from "@/lib/utils";

export function StatusIcon({
  status,
  className,
}: {
  status: TaskStatus;
  className?: string;
}) {
  if (status === "done") {
    return (
      <svg
        viewBox="0 0 16 16"
        aria-hidden="true"
        className={cn("size-4", className)}
      >
        <circle cx="8" cy="8" r="7" className="fill-system-green" />
        <path
          d="m5 8.2 2 2 4-4.2"
          fill="none"
          stroke="white"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (status === "in_progress") {
    return (
      <svg
        viewBox="0 0 16 16"
        aria-hidden="true"
        className={cn("size-4", className)}
      >
        <circle
          cx="8"
          cy="8"
          r="6.25"
          fill="none"
          strokeWidth="1.5"
          className="stroke-system-yellow"
        />
        <path d="M8 3.5a4.5 4.5 0 0 1 0 9Z" className="fill-system-yellow" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className={cn("size-4", className)}
    >
      <circle
        cx="8"
        cy="8"
        r="6.25"
        fill="none"
        strokeWidth="1.5"
        strokeDasharray="2.6 2"
        className="stroke-muted-foreground"
      />
    </svg>
  );
}
