import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Panel({
  title,
  description,
  action,
  footer,
  children,
  className,
  bodyClassName,
}: {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section
      className={cn(
        "flex flex-col rounded-3xl border border-foreground/5 bg-muted/45 p-1.5 shadow-[0_3px_14px_rgb(0_0_0/0.05)]",
        className,
      )}
    >
      <div className="flex flex-1 flex-col rounded-[calc(var(--radius-3xl)-7px)] bg-card shadow-[0_2px_5px_rgb(0_0_0/0.08),0_8px_18px_rgb(0_0_0/0.04)]">
        <header className="flex items-start gap-3 px-5 pt-4.5 pb-3">
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-base font-semibold tracking-tight">
              {title}
            </h2>
            {description && (
              <p className="truncate text-sm text-muted-foreground">
                {description}
              </p>
            )}
          </div>
          {action}
        </header>
        <div className={cn("flex-1 px-5 pb-5", bodyClassName)}>{children}</div>
      </div>
      {footer && (
        <div className="px-3 pt-2.5 pb-1.5 text-sm text-muted-foreground">
          {footer}
        </div>
      )}
    </section>
  );
}
