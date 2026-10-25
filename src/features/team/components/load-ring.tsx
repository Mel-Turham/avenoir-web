import { cn } from "@/lib/utils";

export function loadColor(load: number) {
  if (load >= 85) return "var(--system-red)";
  if (load >= 60) return "var(--system-orange)";
  return "var(--system-green)";
}

export function LoadRing({
  load,
  size = 72,
  stroke = 7,
  label = true,
  className,
}: {
  load: number;
  size?: number;
  stroke?: number;
  label?: boolean;
  className?: string;
}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const color = loadColor(load);

  return (
    <div
      role="img"
      aria-label={`Charge de la semaine : ${load} %`}
      className={cn("relative shrink-0", className)}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          className="stroke-secondary"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          stroke={color}
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - Math.min(load, 100) / 100)}
          className="transition-[stroke-dashoffset] duration-700 ease-apple"
        />
      </svg>
      {label && (
        <span className="absolute inset-0 flex flex-col items-center justify-center leading-none">
          <span className="text-base font-semibold tabular-nums">{load}%</span>
          {size >= 64 && (
            <span className="mt-0.5 text-[10px] text-muted-foreground">
              charge
            </span>
          )}
        </span>
      )}
    </div>
  );
}
