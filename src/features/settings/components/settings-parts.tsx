"use client";

import { type ReactNode, useState } from "react";
import { sileo } from "sileo";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ApiError } from "@/core/api/api-error";
import type { Settings } from "@/features/settings/types";
import { useUpdateSettings } from "@/features/users/hooks/use-user-mutations";
import { cn } from "@/lib/utils";

export const SETTING_CONTROL = "h-9 w-full border-border px-3 sm:w-60";

export function useSetSetting() {
  const updateSettings = useUpdateSettings();
  return <K extends keyof Settings>(key: K, value: Settings[K]) =>
    updateSettings.mutate({ [key]: value } as Partial<Settings>, {
      onError: (error) =>
        sileo.error({
          title: "Préférence non enregistrée",
          description: ApiError.from(error).message,
        }),
    });
}

export function SettingsCard({
  title,
  description,
  footer,
  children,
  className,
}: {
  title?: string;
  description?: string;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className="flex flex-col gap-3">
      {title && (
        <div>
          <h3 className="text-sm font-semibold">{title}</h3>
          {description && (
            <p className="text-sm text-muted-foreground">{description}</p>
          )}
        </div>
      )}
      <div
        className={cn(
          "divide-y overflow-hidden rounded-2xl border bg-card shadow-xs",
          className,
        )}
      >
        {children}
      </div>
      {footer && (
        <p className="px-1 text-xs leading-5 text-muted-foreground">{footer}</p>
      )}
    </section>
  );
}

export function RowText({
  title,
  description,
}: {
  title: string;
  description?: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <p className="text-sm font-medium">{title}</p>
      {description && (
        <p className="text-sm text-muted-foreground">{description}</p>
      )}
    </div>
  );
}

export function Row({
  title,
  description,
  children,
}: {
  title: string;
  description?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:p-5">
      <RowText title={title} description={description} />
      <div className="shrink-0">{children}</div>
    </div>
  );
}

export function SettingSelect({
  value,
  items,
  onChange,
}: {
  value: string;
  items: Record<string, string>;
  onChange: (value: string) => void;
}) {
  return (
    <Select items={items} value={value} onValueChange={(v) => v && onChange(v)}>
      <SelectTrigger className={SETTING_CONTROL}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {Object.entries(items).map(([id, label]) => (
          <SelectItem key={id} value={id}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function ProfileInput({
  value,
  onCommit,
  ariaLabel,
  nullable = false,
  placeholder,
  type = "text",
}: {
  value: string | null;
  onCommit: (value: string | null) => Promise<unknown>;
  ariaLabel: string;
  nullable?: boolean;
  placeholder?: string;
  type?: string;
}) {
  const current = value ?? "";
  const [draft, setDraft] = useState(current);
  const [synced, setSynced] = useState(current);

  if (synced !== current) {
    setSynced(current);
    setDraft(current);
  }

  return (
    <Input
      type={type}
      value={draft}
      placeholder={placeholder}
      aria-label={ariaLabel}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => {
        const next = draft.trim();
        if (next === current || (!next && !nullable)) return setDraft(current);
        onCommit(next || null).catch(() => setDraft(current));
      }}
      onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
      className={SETTING_CONTROL}
    />
  );
}
