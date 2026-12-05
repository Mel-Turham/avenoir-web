"use client";

import { formatDistanceToNowStrict } from "date-fns";
import { fr } from "date-fns/locale";
import { useRouter } from "next/navigation";
import { type ReactNode, useEffect, useState } from "react";
import { sileo } from "sileo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { GoogleCalendar } from "@/components/ui/svgs/googleCalendar";
import { MicrosoftOutlook } from "@/components/ui/svgs/microsoftOutlook";
import { Switch } from "@/components/ui/switch";
import { ApiError } from "@/core/api/api-error";
import { settingsRoute } from "@/core/config/app-routes";
import {
  useConnectCalendar,
  useDisconnectCalendar,
  useIntegrations,
  useSyncCalendar,
  useUpdateCalendars,
} from "@/features/integrations/hooks/use-integrations";
import { cn } from "@/lib/utils";
import type {
  CalendarIntegration,
  CalendarProvider,
  ExternalCalendar,
} from "@/shared/types/integration";

const PROVIDERS: Record<
  CalendarProvider,
  {
    name: string;
    company: string;
    description: string;
    callback: string;
    logo: ReactNode;
  }
> = {
  google: {
    name: "Google Agenda",
    company: "Google",
    description: "Agendas personnels et Google Workspace.",
    callback: "google",
    logo: <GoogleCalendar className="size-5" />,
  },
  outlook: {
    name: "Outlook Agenda",
    company: "Microsoft",
    description: "Agendas Microsoft 365 et Outlook.com.",
    callback: "outlookCalendar",
    logo: <MicrosoftOutlook className="size-5" />,
  },
};

const callbackError = (reason: string | null, name: string) =>
  ({
    denied: `Vous avez refusé l’accès à ${name}.`,
    expired: "La demande a expiré. Relancez la connexion.",
    invalid_state: "La demande de connexion est invalide. Relancez-la.",
    missing_scopes: `Autorisez l’accès complet à ${name} pour activer la synchronisation.`,
  })[reason ?? ""] ?? `La connexion à ${name} a échoué. Réessayez.`;

const fail = (title: string) => (error: unknown) =>
  sileo.error({ title, description: ApiError.from(error).message });

function useCallbackToast(provider: CalendarProvider) {
  const router = useRouter();
  useEffect(() => {
    const { name, callback } = PROVIDERS[provider];
    const params = new URLSearchParams(window.location.search);
    const result = params.get(callback);
    if (!result) return;
    if (result === "connected") {
      sileo.success({
        title: `${name} connecté`,
        description: "La première synchronisation est en cours.",
      });
    } else {
      sileo.error({
        title: "Connexion impossible",
        description: callbackError(params.get("reason"), name),
      });
    }
    router.replace(settingsRoute("integrations"));
  }, [router, provider]);
}

function syncLabel(google: CalendarIntegration) {
  if (google.syncing) return "Synchronisation en cours…";
  if (!google.lastSyncedAt) return "Pas encore synchronisé";
  return `Synchronisé il y a ${formatDistanceToNowStrict(new Date(google.lastSyncedAt), { locale: fr })}`;
}

function StatusBadge({ google }: { google: CalendarIntegration }) {
  if (google.status === "revoked") {
    return <Badge variant="destructive">Accès révoqué</Badge>;
  }
  if (google.status === "error") {
    return <Badge variant="destructive">Erreur</Badge>;
  }
  return <Badge variant="secondary">Connecté</Badge>;
}

export function CalendarIntegrationRow({
  provider,
}: {
  provider: CalendarProvider;
}) {
  useCallbackToast(provider);
  const meta = PROVIDERS[provider];
  const { data, isPending, isError, refetch } = useIntegrations();
  const connect = useConnectCalendar();
  const sync = useSyncCalendar();
  const [disconnectOpen, setDisconnectOpen] = useState(false);
  const google = data?.[provider];

  const startConnect = () =>
    connect.mutate(provider, { onError: fail("Connexion impossible") });

  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-4 p-4 sm:p-5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border bg-background">
          {meta.logo}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">{meta.name}</p>
          {isPending ? (
            <Skeleton className="mt-1 h-4 w-48" />
          ) : (
            <p className="truncate text-sm text-muted-foreground">
              {google?.connected
                ? `${google.accountEmail} · ${syncLabel(google)}`
                : meta.description}
            </p>
          )}
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          {isError ? (
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              Réessayer
            </Button>
          ) : isPending ? null : !google?.available ? (
            <Badge variant="secondary">Indisponible</Badge>
          ) : google.connected ? (
            <>
              <span className="hidden sm:inline-flex">
                <StatusBadge google={google} />
              </span>
              {google.status === "revoked" ? (
                <Button
                  size="sm"
                  className="min-w-28"
                  loading={connect.isPending}
                  onClick={startConnect}
                >
                  Reconnecter
                </Button>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  className="min-w-32"
                  loading={sync.isPending || google.syncing}
                  onClick={() =>
                    sync.mutate(provider, {
                      onError: fail("Synchronisation impossible"),
                    })
                  }
                >
                  Synchroniser
                </Button>
              )}
            </>
          ) : (
            <Button
              size="sm"
              className="min-w-28"
              loading={connect.isPending}
              onClick={startConnect}
            >
              Connecter
            </Button>
          )}
        </div>
      </div>

      {google?.connected && (
        <ConnectedDetails
          provider={provider}
          google={google}
          onDisconnect={() => setDisconnectOpen(true)}
        />
      )}

      {google?.connected && (
        <DisconnectDialog
          provider={provider}
          open={disconnectOpen}
          onOpenChange={setDisconnectOpen}
          exportName={google.exportCalendar?.name}
        />
      )}
    </div>
  );
}

function ConnectedDetails({
  provider,
  google,
  onDisconnect,
}: {
  provider: CalendarProvider;
  google: CalendarIntegration;
  onDisconnect: () => void;
}) {
  const calendars = google.calendars ?? [];

  return (
    <div className="flex flex-col gap-4 border-t bg-muted/30 p-4 sm:p-5">
      {google.status !== "active" && google.lastError && (
        <p className="rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
          {google.lastError}
        </p>
      )}

      <div className="flex flex-col gap-2">
        <div>
          <p className="text-sm font-medium">Agendas importés</p>
          <p className="text-sm text-muted-foreground">
            Leurs événements apparaissent dans votre espace personnel, en
            lecture seule.
          </p>
        </div>
        {calendars.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Aucun agenda trouvé sur ce compte.
          </p>
        ) : (
          <ul className="divide-y overflow-hidden rounded-xl border bg-card">
            {calendars.map((calendar) => (
              <CalendarRow
                key={calendar.id}
                provider={provider}
                calendar={calendar}
              />
            ))}
          </ul>
        )}
      </div>

      {google.exportCalendar && (
        <p className="text-sm text-muted-foreground">
          Vos événements Avenoir sont aussi copiés dans l’agenda «{" "}
          {google.exportCalendar.name} » de votre compte{" "}
          {PROVIDERS[provider].company}.
        </p>
      )}

      <div className="flex justify-end">
        <Button
          variant="ghost"
          size="sm"
          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
          onClick={onDisconnect}
        >
          Déconnecter {PROVIDERS[provider].name}
        </Button>
      </div>
    </div>
  );
}

function CalendarRow({
  provider,
  calendar,
}: {
  provider: CalendarProvider;
  calendar: ExternalCalendar;
}) {
  const update = useUpdateCalendars();
  const [selected, setSelected] = useState(calendar.selected);
  const [synced, setSynced] = useState(calendar.selected);

  if (synced !== calendar.selected) {
    setSynced(calendar.selected);
    setSelected(calendar.selected);
  }

  function toggle(next: boolean) {
    setSelected(next);
    update.mutate(
      { provider, calendars: [{ id: calendar.id, selected: next }] },
      {
        onError: (error) => {
          setSelected(!next);
          fail("Agenda non mis à jour")(error);
        },
      },
    );
  }

  return (
    <li className="flex items-center gap-3 px-3 py-2.5">
      <span
        aria-hidden="true"
        className="size-2.5 shrink-0 rounded-full"
        style={{ backgroundColor: calendar.color ?? "var(--muted-foreground)" }}
      />
      <span className="min-w-0 flex-1 truncate text-sm">{calendar.name}</span>
      {calendar.primary && (
        <Badge variant="secondary" className="hidden sm:inline-flex">
          Principal
        </Badge>
      )}
      <Switch
        checked={selected}
        disabled={update.isPending}
        onCheckedChange={toggle}
        aria-label={`Synchroniser ${calendar.name}`}
        className={cn(update.isPending && "opacity-70")}
      />
    </li>
  );
}

function DisconnectDialog({
  provider,
  open,
  onOpenChange,
  exportName,
}: {
  provider: CalendarProvider;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  exportName?: string;
}) {
  const { name, company } = PROVIDERS[provider];
  const disconnect = useDisconnectCalendar();
  const [removeCalendar, setRemoveCalendar] = useState(true);

  function confirm() {
    disconnect.mutate(
      { provider, removeCalendar },
      {
        onSuccess: () => {
          onOpenChange(false);
          sileo.success({ title: `${name} déconnecté` });
        },
        onError: fail("Déconnexion impossible"),
      },
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Déconnecter {name} ?</DialogTitle>
          <DialogDescription>
            Les événements importés de {company} seront retirés d’Avenoir et la
            synchronisation s’arrêtera.
          </DialogDescription>
        </DialogHeader>
        {exportName && (
          <div className="flex items-start gap-3 text-sm">
            <Checkbox
              id={`remove-${provider}-calendar`}
              checked={removeCalendar}
              onCheckedChange={(checked) => setRemoveCalendar(Boolean(checked))}
              className="mt-0.5"
            />
            <label htmlFor={`remove-${provider}-calendar`}>
              Supprimer aussi l’agenda « {exportName} » de mon compte {company}
            </label>
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button
            variant="destructive"
            className="sm:min-w-32"
            loading={disconnect.isPending}
            onClick={confirm}
          >
            Déconnecter
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
