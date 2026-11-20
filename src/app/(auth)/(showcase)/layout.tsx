import { AuthShowcase } from "@/features/auth/components/auth-showcase";

export default function ShowcaseLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      {children}
      <AuthShowcase />
    </div>
  );
}
