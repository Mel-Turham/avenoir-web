import { ViewTransition } from "react";
import { AuthShowcase } from "@/features/auth/components/auth-showcase";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <ViewTransition>
      <div className="grid min-h-svh lg:grid-cols-2">
        {children}
        <AuthShowcase />
      </div>
    </ViewTransition>
  );
}
