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
        "flex min-w-0 flex-col surface-shell",
        className,
      )}
    >
      <div className="flex flex-1 flex-col surface-card">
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
