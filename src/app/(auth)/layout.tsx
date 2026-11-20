import { ViewTransition } from "react";
import { GuestOnly } from "@/features/auth/components/auth-guards";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <ViewTransition>
      <GuestOnly>{children}</GuestOnly>
    </ViewTransition>
  );
}
