import { Brand } from "@/components/brand/logo";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-8 bg-muted px-4 py-12">
      <Brand size={44} priority />
      <main className="w-full max-w-sm">{children}</main>
    </div>
  );
}
