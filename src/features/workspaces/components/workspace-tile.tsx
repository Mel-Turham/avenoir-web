import Image from "next/image";
import type { Workspace } from "@/features/workspaces/types";
import { COLORS } from "@/lib/colors";
import { cn } from "@/lib/utils";

const SIZES = {
  sm: { box: "size-8 rounded-lg text-sm", px: 32 },
  lg: { box: "size-14 rounded-2xl text-xl", px: 56 },
} as const;

export function WorkspaceTile({
  workspace,
  size = "sm",
  className,
}: {
  workspace: Pick<Workspace, "name" | "color" | "image">;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const { box, px } = SIZES[size];

  if (workspace.image) {
    return (
      <Image
        src={workspace.image}
        alt=""
        aria-hidden="true"
        width={px}
        height={px}
        className={cn("shrink-0 object-cover", box, className)}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center font-semibold text-white",
        box,
        COLORS[workspace.color].dot,
        className,
      )}
    >
      {workspace.name.charAt(0).toUpperCase()}
    </span>
  );
}
