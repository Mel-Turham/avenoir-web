import { ViewTransition } from "react";
export default function LandingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ViewTransition>
      <div className="flex min-h-svh flex-col">{children}</div>
    </ViewTransition>
  );
}
