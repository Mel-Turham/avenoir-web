"use client";

import { useTheme } from "next-themes";
import type { CSSProperties, ReactNode } from "react";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  EmptyStates,
  type EmptyState as Illustration,
} from "@/components/ui/empty-states";
import { useHydrated } from "@/hooks/use-hydrated";
import { cn } from "@/lib/utils";

const SIZES = {
  default: { width: 240, height: 180 },
  sm: { width: 160, height: 120 },
} as const;

const mix = (token: string, amount: number, base = "transparent") =>
  `color-mix(in oklab, var(${token}) ${amount}%, ${base})`;

const PALETTE = {
  "--ei-bg": "var(--muted)",
  "--ei-well": mix("--foreground", 5, "var(--muted)"),
  "--ei-top": "var(--card)",
  "--ei-bottom": mix("--foreground", 3, "var(--card)"),
  "--ei-edge": mix("--muted-foreground", 38),
  "--ei-faint": mix("--muted-foreground", 18),
  "--ei-ink": "var(--muted-foreground)",
  "--ei-light": mix("--foreground", 10, "var(--card)"),
  "--ei-shadow": "#000",
  "--ei-accent": "var(--primary)",
} as CSSProperties;

const SHADOW_ALPHA = { light: 0.1, dark: 0.45 } as const;

export function EmptyState({
  illustration,
  title,
  description,
  action,
  size = "default",
  bordered = false,
  className,
}: {
  illustration: Illustration;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  size?: keyof typeof SIZES;
  bordered?: boolean;
  className?: string;
}) {
  const { resolvedTheme } = useTheme();
  const hydrated = useHydrated();
  const theme = hydrated && resolvedTheme === "dark" ? "dark" : "light";

  return (
    <Empty
      className={cn(
        size === "sm" ? "gap-3 p-4" : "gap-4",
        bordered && "rounded-2xl border border-dashed",
        className,
      )}
    >
      <EmptyHeader>
        <EmptyStates
          state={illustration}
          theme={theme}
          title=""
          aria-hidden="true"
          className="max-w-full"
          style={
            {
              ...PALETTE,
              "--ei-shadow-alpha": SHADOW_ALPHA[theme],
            } as CSSProperties
          }
          {...SIZES[size]}
        />
        <EmptyTitle className={size === "sm" ? "text-sm" : undefined}>
          {title}
        </EmptyTitle>
        {description && <EmptyDescription>{description}</EmptyDescription>}
      </EmptyHeader>
      {action && <EmptyContent>{action}</EmptyContent>}
    </Empty>
  );
}
