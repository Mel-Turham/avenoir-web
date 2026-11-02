import type { Workspace } from "@/features/workspaces/types";
import { COLORS } from "@/lib/colors";
import { cn } from "@/lib/utils";

export function WorkspaceTile({ workspace }: { workspace: Workspace }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-lg text-sm font-semibold text-white",
        COLORS[workspace.color].dot,
      )}
    >
      {workspace.name.charAt(0).toUpperCase()}
    </span>
  );
}
