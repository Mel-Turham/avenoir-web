import { COLORS, type ColorKey } from "@/lib/colors";
import { cn } from "@/lib/utils";

export function CategoryDot({
  color,
  className,
}: {
  color: ColorKey;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-block size-2 shrink-0 rounded-full",
        COLORS[color].dot,
        className,
      )}
    />
  );
}
