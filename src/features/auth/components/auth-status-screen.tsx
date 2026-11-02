import type { ReactNode } from "react";
import {
  type AuthStatus,
  AuthStatusIcon,
} from "@/features/auth/components/status-icon";

export function AuthStatusScreen({
  status,
  title,
  description,
  footer,
  children,
}: {
  status: AuthStatus;
  title: string;
  description: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="w-full max-w-sm text-center">
      <AuthStatusIcon status={status} />
      <h1 className="mt-6 text-2xl font-semibold">{title}</h1>
      <div className="mt-2 text-sm leading-6 text-muted-foreground">
        {description}
      </div>
      {children && <div className="mt-8">{children}</div>}
      {footer && (
        <div className="mt-6 text-sm text-muted-foreground">{footer}</div>
      )}
    </section>
  );
}
