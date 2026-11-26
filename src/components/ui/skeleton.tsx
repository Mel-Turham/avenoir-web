"use client";

import { cn } from "cn";

const syncWithTimeline = (node: HTMLDivElement | null) => {
  if (!node || typeof node.getAnimations !== "function") return;
  for (const animation of node.getAnimations()) animation.startTime = 0;
};

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      ref={syncWithTimeline}
      data-slot="skeleton"
      className={cn("skeleton-shimmer rounded-2xl", className)}
      {...props}
    />
  );
}

export { Skeleton };
