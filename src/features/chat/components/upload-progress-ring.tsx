"use client";

import { useUploadProgress } from "@/features/chat/lib/upload-progress";
import { cn } from "@/lib/utils";

const RADIUS = 15;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function UploadProgressRing({
  messageId,
  className,
}: {
  messageId: string;
  className?: string;
}) {
  const progress = useUploadProgress(messageId);
  if (progress === undefined) return null;

  return (
    <span
      role="progressbar"
      aria-label="Envoi en cours"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress * 100)}
      className={cn(
        "pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-black/35 animate-in fade-in-0 duration-150",
        className,
      )}
    >
      <svg
        viewBox="0 0 36 36"
        className="size-11 -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx="18"
          cy="18"
          r={RADIUS}
          fill="none"
          strokeWidth="3"
          className="stroke-white/30"
        />
        <circle
          cx="18"
          cy="18"
          r={RADIUS}
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - Math.max(progress, 0.04))}
          className="stroke-white transition-[stroke-dashoffset] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
        />
      </svg>
    </span>
  );
}
