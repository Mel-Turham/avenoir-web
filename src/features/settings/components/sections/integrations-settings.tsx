"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Apple } from "@/components/ui/svgs/apple";
import { AppleDark } from "@/components/ui/svgs/appleDark";
import { MicrosoftOutlook } from "@/components/ui/svgs/microsoftOutlook";
import { GoogleCalendarIntegration } from "@/features/integrations/components/google-calendar-integration";
import {
  RowText,
  SettingsCard,
} from "@/features/settings/components/settings-parts";

const INTEGRATIONS = [
  {
    name: "Outlook",
    description: "Comptes Microsoft 365 et Outlook.com.",
    logo: <MicrosoftOutlook className="size-5" />,
  },
  {
    name: "Apple Calendar",
    description: "Calendriers iCloud.",
    logo: (
      <>
        <Apple className="size-5 dark:hidden" />
        <AppleDark className="hidden size-5 dark:block" />
      </>
    ),
  },
];

export function IntegrationsSettings() {
  return (
    <SettingsCard>
      <GoogleCalendarIntegration />
      {INTEGRATIONS.map((integration) => (
        <div
          key={integration.name}
          className="flex items-center gap-4 p-4 sm:p-5"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border bg-background">
            {integration.logo}
          </span>
          <RowText
            title={integration.name}
            description={integration.description}
          />
          <div className="ml-auto flex shrink-0 items-center gap-3">
            <Badge variant="secondary" className="hidden sm:inline-flex">
              Bientôt
            </Badge>
            <Button variant="outline" size="sm" disabled>
              Connecter
            </Button>
          </div>
        </div>
      ))}
    </SettingsCard>
  );
}
