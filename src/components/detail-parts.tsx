import type { IconSvgElement } from "@hugeicons/react";
import { HugeiconsIcon } from "@hugeicons/react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function DetailBody({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-6 pb-6">
      {children}
    </div>
  );
}

export function DetailSection({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2.5">
      <header className="flex items-center justify-between">
        <h3 className="text-xs font-medium text-muted-foreground">{title}</h3>
        {action}
      </header>
      {children}
    </section>
  );
}

export function DetailRows({ children }: { children: ReactNode }) {
  return (
    <dl className="divide-y overflow-hidden rounded-xl border bg-card">
      {children}
    </dl>
  );
}

export function DetailRow({
  icon,
  label,
  children,
}: {
  icon: IconSvgElement;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-11 items-center gap-3 px-3.5 py-2.5 text-sm">
      <dt className="flex w-28 shrink-0 items-center gap-2.5 text-muted-foreground">
        <HugeiconsIcon icon={icon} className="size-4" />
        {label}
      </dt>
      <dd className="min-w-0 flex-1">{children}</dd>
    </div>
  );
}

export function DetailFooter({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <footer
      className={cn(
        "flex items-center gap-2 border-t bg-background px-6 py-4",
        className,
      )}
    >
      {children}
    </footer>
  );
}
