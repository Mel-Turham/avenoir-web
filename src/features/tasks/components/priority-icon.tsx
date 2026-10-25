import { PRIORITY_META } from "@/features/tasks/lib/task-meta";
import type { TaskPriority } from "@/features/tasks/types";
import { cn } from "@/lib/utils";

const BARS = [
  { x: 1.5, y: 9.5, height: 5 },
  { x: 6.5, y: 6, height: 8.5 },
  { x: 11.5, y: 2.5, height: 12 },
];

export function PriorityIcon({
  priority,
  className,
}: {
  priority: TaskPriority;
  className?: string;
}) {
  const { text, level } = PRIORITY_META[priority];

  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className={cn("size-4 shrink-0", text, className)}
    >
      {BARS.map((bar, index) => (
        <rect
          key={bar.x}
          x={bar.x}
          y={bar.y}
          width={3}
          height={bar.height}
          rx={1}
          fill="currentColor"
          className={cn(
            "transition-opacity duration-200",
            index >= level && "opacity-25",
          )}
        />
      ))}
    </svg>
  );
}
