"use client";

import { useEffect } from "react";
import { useAppStore } from "@/store/app-store";

const VARIABLES = [
  "--primary",
  "--sidebar-primary",
  "--ring",
  "--sidebar-ring",
];

export function AccentColorSync() {
  const { settings } = useAppStore();

  useEffect(() => {
    const root = document.documentElement.style;
    const color = `var(--system-${settings.accentColor})`;
    root.setProperty("--primary", color);
    root.setProperty("--sidebar-primary", color);
    root.setProperty(
      "--ring",
      `color-mix(in oklab, ${color} 55%, transparent)`,
    );
    root.setProperty(
      "--sidebar-ring",
      `color-mix(in oklab, ${color} 55%, transparent)`,
    );
    return () => {
      for (const variable of VARIABLES) root.removeProperty(variable);
    };
  }, [settings.accentColor]);

  return null;
}
