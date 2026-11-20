"use client";

import { defaultSettings } from "@/features/settings/mock";
import type { Settings } from "@/features/settings/types";
import { useUserSettings } from "@/features/users/hooks/use-me";

export function useSettings(): Settings {
  return useUserSettings() ?? defaultSettings;
}
