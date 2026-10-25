import { cn } from "@/lib/utils";

type Mode = "light" | "dark";

const PALETTE: Record<
  Mode,
  { bg: string; panel: string; line: string; accent: string }
> = {
  light: {
    bg: "bg-[#e5e5ea]",
    panel: "bg-white",
    line: "bg-[#d1d1d6]",
    accent: "bg-primary/70",
  },
  dark: {
    bg: "bg-[#1c1c1e]",
    panel: "bg-[#2c2c2e]",
    line: "bg-[#48484a]",
    accent: "bg-primary/80",
  },
};

function MiniWindow({ mode }: { mode: Mode }) {
  const c = PALETTE[mode];
  return (
    <div
      className={cn(
        "absolute inset-0 flex items-end justify-center px-6 pt-6",
        c.bg,
      )}
    >
      <div
        className={cn(
          "flex h-full w-full max-w-56 gap-2 rounded-t-lg p-2 shadow-sm",
          c.panel,
        )}
      >
        <div className="flex w-1/4 flex-col gap-1.5">
          <span className={cn("h-1.5 w-full rounded-full", c.accent)} />
          <span className={cn("h-1.5 w-3/4 rounded-full", c.line)} />
          <span className={cn("h-1.5 w-4/5 rounded-full", c.line)} />
          <span className={cn("h-1.5 w-2/3 rounded-full", c.line)} />
        </div>
        <div className="flex flex-1 flex-col gap-1.5">
          <span className={cn("h-2 w-1/2 rounded-full", c.line)} />
          <div className="grid flex-1 grid-cols-3 gap-1">
            {Array.from({ length: 6 }, (_, i) => (
              <span
                // biome-ignore lint/suspicious/noArrayIndexKey: liste statique
                key={i}
                className={cn(
                  "rounded",
                  i === 1 || i === 5 ? c.accent : c.line,
                  "opacity-60",
                )}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ThemePreview({ theme }: { theme: "system" | Mode }) {
  return (
    <div className="relative aspect-[16/9] overflow-hidden">
      {theme === "system" ? (
        <>
          <MiniWindow mode="light" />
          <div className="absolute inset-0 [clip-path:polygon(55%_0,100%_0,100%_100%,45%_100%)]">
            <MiniWindow mode="dark" />
          </div>
        </>
      ) : (
        <MiniWindow mode={theme} />
      )}
    </div>
  );
}
