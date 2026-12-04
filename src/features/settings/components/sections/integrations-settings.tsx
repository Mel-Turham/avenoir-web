"use client";

import Link from "next/link";
import { APP_ROUTES } from "@/core/config/app-routes";
import { CalendarIntegrationRow } from "@/features/integrations/components/calendar-integration";
import { MailAccountsSettings } from "@/features/mail/components/mail-accounts-settings";
import { SettingsCard } from "@/features/settings/components/settings-parts";

export function IntegrationsSettings() {
  return (
    <div className="flex flex-col gap-8">
      <SettingsCard
        title="Agendas"
        description="Synchronisez vos événements avec vos autres agendas."
        footer={
          <>
            Avenoir lit les agendas que vous choisissez et écrit uniquement
            dans un agenda « Avenoir » qu’il crée.{" "}
            <Link
              href={`${APP_ROUTES.privacy}#donnees-google`}
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              Comment nous utilisons vos données Google
            </Link>
          </>
        }
      >
        <CalendarIntegrationRow provider="google" />
        <CalendarIntegrationRow provider="outlook" />
      </SettingsCard>

      <SettingsCard
        title="Boîtes mail"
        description="Lisez, répondez et envoyez vos e-mails depuis Avenoir."
        footer={
          <>
            Avenoir n’enregistre pas vos e-mails : ils sont lus directement
            chez votre fournisseur. Seuls les accès, chiffrés, sont conservés.{" "}
            <Link
              href={APP_ROUTES.privacy}
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              En savoir plus
            </Link>
          </>
        }
      >
        <MailAccountsSettings />
      </SettingsCard>
    </div>
  );
}
