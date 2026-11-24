"use client";

import { isSameYear } from "date-fns";
import { sileo } from "sileo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/core/api/api-error";
import {
  useRevokeOtherSessions,
  useRevokeSession,
  useSessions,
} from "@/features/users/hooks/use-sessions";
import { fmt } from "@/lib/date";
import { cn } from "@/lib/utils";
import type { ApiSession } from "@/shared/types/session";

const UNKNOWN = "Inconnu";

const COLUMNS = ["Appareil", "Emplacement", "Connexion", "Dernière activité"];

const DBIP_URL = "https://db-ip.com/";

const CELL = "px-4 py-3.5 first:pl-5 last:pr-5";

const deviceName = ({ device }: ApiSession) => {
  const browser = device.browser?.replace(/\s+[\d.]+$/, "") ?? null;
  if (browser && device.os) return `${browser} (${device.os})`;
  return browser ?? device.os ?? device.label;
};

const formatLocation = ({ location }: ApiSession) =>
  location
    ? [location.city, location.region, location.country]
        .filter(Boolean)
        .join(", ")
    : UNKNOWN;

const formatDate = (value: string | null | undefined) => {
  if (!value) return UNKNOWN;
  const date = new Date(value);
  return fmt(
    date,
    isSameYear(date, new Date()) ? "d MMM, HH:mm" : "d MMM yyyy, HH:mm",
  );
};

function SessionRow({ session }: { session: ApiSession }) {
  const revoke = useRevokeSession();
  const name = deviceName(session);

  const onRevoke = () =>
    revoke.mutate(session.id, {
      onSuccess: () =>
        sileo.success({ title: "Session déconnectée", description: name }),
      onError: (error) =>
        sileo.error({
          title: "Déconnexion impossible",
          description: ApiError.from(error).message,
        }),
    });

  return (
    <tr className="group/session">
      <td className={cn(CELL, "font-medium text-foreground")}>
        <span className="flex items-center gap-2.5">
          <span className="truncate" title={session.userAgent ?? undefined}>
            {name}
          </span>
          {session.current && (
            <Badge className="bg-primary/15 text-primary">Actuel</Badge>
          )}
        </span>
      </td>
      <td
        className={cn(CELL, "max-w-56 truncate")}
        title={session.ip ?? undefined}
      >
        {formatLocation(session)}
      </td>
      <td className={cn(CELL, "tabular-nums")}>
        {formatDate(session.signedInAt)}
      </td>
      <td className={cn(CELL, "tabular-nums")}>
        {formatDate(session.lastActiveAt)}
      </td>
      <td className={cn(CELL, "w-0 text-right")}>
        {!session.current && (
          <Button
            variant="ghost"
            size="sm"
            disabled={revoke.isPending}
            onClick={onRevoke}
            aria-label={`Déconnecter ${name}`}
            className="text-muted-foreground hover:text-destructive sm:opacity-0 sm:group-hover/session:opacity-100 sm:focus-visible:opacity-100"
          >
            Déconnecter
          </Button>
        )}
      </td>
    </tr>
  );
}

function SkeletonRows() {
  return Array.from({ length: 2 }, (_, index) => (
    <tr key={index}>
      {COLUMNS.map((column) => (
        <td key={column} className={CELL}>
          <Skeleton className="h-4 w-24 rounded-md" />
        </td>
      ))}
      <td className={CELL} />
    </tr>
  ));
}

export function ActiveSessions() {
  const { data: sessions, isPending, isError, refetch } = useSessions();
  const revokeOthers = useRevokeOtherSessions();
  const others = sessions?.filter((session) => !session.current).length ?? 0;

  const onRevokeOthers = () =>
    revokeOthers.mutate(undefined, {
      onSuccess: (revoked) =>
        sileo.success({
          title:
            revoked > 1
              ? `${revoked} sessions déconnectées`
              : "Session déconnectée",
        }),
      onError: (error) =>
        sileo.error({
          title: "Déconnexion impossible",
          description: ApiError.from(error).message,
        }),
    });

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold">Sessions actives</h3>
          <p className="text-sm text-muted-foreground">
            Les appareils actuellement connectés à votre compte.
          </p>
        </div>
        {others > 0 && (
          <Button
            variant="outline"
            size="sm"
            disabled={revokeOthers.isPending}
            onClick={onRevokeOthers}
            className="shrink-0"
          >
            Déconnecter les autres
          </Button>
        )}
      </div>

      <div className="overflow-hidden rounded-2xl border bg-card shadow-xs">
        {isError ? (
          <div className="flex items-center justify-between gap-4 p-5 text-sm text-muted-foreground">
            Impossible de charger vos sessions.
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              Réessayer
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[40rem] text-left text-sm whitespace-nowrap">
              <thead className="text-muted-foreground">
                <tr className="border-b">
                  {COLUMNS.map((column) => (
                    <th
                      key={column}
                      scope="col"
                      className={cn(CELL, "py-3 font-medium")}
                    >
                      {column}
                    </th>
                  ))}
                  <th scope="col" className={CELL}>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y text-muted-foreground">
                {isPending ? (
                  <SkeletonRows />
                ) : (
                  sessions.map((session) => (
                    <SessionRow key={session.id} session={session} />
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <p className="text-xs text-muted-foreground">
        Emplacement approximatif déduit de l’adresse IP.{" "}
        <a
          href={DBIP_URL}
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-2 hover:text-foreground"
        >
          IP Geolocation by DB-IP
        </a>
      </p>
    </section>
  );
}
