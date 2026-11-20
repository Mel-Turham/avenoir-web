import type { ReactNode } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { SettingsNav } from "@/features/settings/components/settings-nav";

export function SettingsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-full flex-col">
      <PageHeader
        title="Paramètres"
        description="Les modifications s'appliquent immédiatement"
      />
      <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-4 md:grid-cols-[13rem_minmax(0,1fr)] md:gap-10 md:px-6 md:py-8">
        <aside className="min-w-0 md:sticky md:top-24 md:self-start">
          <SettingsNav />
        </aside>
        <main className="min-w-0 max-w-3xl">{children}</main>
      </div>
    </div>
  );
}
