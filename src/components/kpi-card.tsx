import type { ReactNode } from "react";

const accents = {
  blue: "var(--system-blue)",
  green: "var(--system-green)",
  orange: "var(--system-orange)",
  purple: "var(--system-purple)",
} as const;

export function KpiCard({
  icon,
  accent,
  label,
  value,
  detail,
}: {
  icon: ReactNode;
  accent: keyof typeof accents;
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="surface-shell">
      <div
        className="flex min-h-28 flex-col justify-between surface-card p-3 sm:p-4"
      >
        <div className="flex min-w-0 items-center gap-3">
          <span
            className="flex size-9 shrink-0 items-center justify-center rounded-xl text-white [&_path]:stroke-[1.75] [&_svg]:size-4.5"
            style={{
              background: `linear-gradient(180deg, color-mix(in oklab, ${accents[accent]} 84%, var(--card)), color-mix(in oklab, ${accents[accent]} 92%, var(--card)))`,
              boxShadow: `0 4px 10px -3px color-mix(in oklab, ${accents[accent]} 35%, var(--card)), inset 0 0 0 1px color-mix(in oklab, ${accents[accent]}, black 10%), inset 0 1px 0 rgb(255 255 255 / 0.14)`,
            }}
          >
            {icon}
          </span>
          <p className="truncate text-base text-muted-foreground">{label}</p>
        </div>
        <p className="text-3xl font-semibold tracking-tight tabular-nums">
          {value}
        </p>
      </div>
      <p className="truncate px-2.5 py-2 text-sm text-muted-foreground">
        {detail}
      </p>
    </div>
  );
}
