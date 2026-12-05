"use client";

import {
  Add01Icon,
  Logout01Icon,
  Mail01Icon,
  MoreHorizontalIcon,
  PencilEdit02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { sileo } from "sileo";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/core/api/api-error";
import { APP_ROUTES, settingsRoute } from "@/core/config/app-routes";
import { queryKeys } from "@/core/query/query-keys";
import { MailAccountDialog } from "@/features/mail/components/mail-account-dialog";
import {
  BrandIcon,
  DisconnectDialog,
} from "@/features/mail/components/mail-accounts";
import {
  useMailAccounts,
  useReconnectMailAccount,
} from "@/features/mail/hooks/use-mail-accounts";
import { accountLabel } from "@/features/mail/lib/mail";
import { useMailStore } from "@/features/mail/store/mail-store";
import type { MailAccount, MailRealtimeMode } from "@/features/mail/types";

const CALLBACK_PROVIDERS = { outlook: "Outlook", gmail: "Gmail" } as const;

const callbackError = (reason: string | null, provider: string) =>
  ({
    denied: `Vous avez refusé l’accès à votre boîte ${provider}.`,
    expired: "La demande a expiré. Relancez la connexion.",
    invalid_state: "La demande de connexion est invalide. Relancez-la.",
    missing_scopes:
      "Autorisez l’accès complet à vos e-mails pour connecter ce compte.",
    already_connected: "Cette boîte mail est déjà connectée à Avenoir.",
    too_many_accounts:
      "Vous avez atteint la limite de comptes. Déconnectez-en un pour en ajouter un autre.",
  })[reason ?? ""] ?? `La connexion à ${provider} a échoué. Réessayez.`;

const REALTIME: Record<MailRealtimeMode, string> = {
  webhook: "Réception en temps réel",
  idle: "Réception en temps réel",
  polling: "Relève automatique",
};

function useMailCallback() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const setActiveAccount = useMailStore((s) => s.setActiveAccount);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const key = (["outlook", "gmail"] as const).find((k) => params.has(k));
    if (!key) return;
    const provider = CALLBACK_PROVIDERS[key];
    if (params.get(key) === "connected") {
      const accountId = params.get("accountId");
      if (accountId) setActiveAccount(accountId);
      queryClient.invalidateQueries({ queryKey: queryKeys.mail.accounts() });
      sileo.success({
        title: "Boîte mail connectée",
        description: `Vos e-mails ${provider} arrivent dans Avenoir.`,
      });
    } else {
      sileo.error({
        title: "Connexion impossible",
        description: callbackError(params.get("reason"), provider),
      });
    }
    router.replace(settingsRoute("integrations"));
  }, [router, queryClient, setActiveAccount]);
}

export function MailAccountsSettings() {
  useMailCallback();
  const { data, isPending, isError, error, refetch, isRefetching } =
    useMailAccounts();
  const openAccountDialog = useMailStore((s) => s.openAccountDialog);
  const [leaving, setLeaving] = useState<MailAccount | null>(null);
  const accounts = data?.accounts ?? [];
  const maxAccounts = data?.maxAccounts ?? 0;
  const full = Boolean(data) && accounts.length >= maxAccounts;

  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-4 p-4 sm:p-5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border bg-background">
          <HugeiconsIcon icon={Mail01Icon} className="size-5 text-primary" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">Comptes mail</p>
          {isPending ? (
            <Skeleton className="mt-1 h-4 w-40" />
          ) : (
            <p className="truncate text-sm text-muted-foreground">
              {isError
                ? "Comptes indisponibles"
                : accounts.length === 0
                  ? `Connectez jusqu’à ${maxAccounts} boîtes mail.`
                  : `${accounts.length} sur ${maxAccounts} comptes connectés`}
            </p>
          )}
        </div>
        <Button
          size="sm"
          disabled={!data || full}
          onClick={() => openAccountDialog({ mode: "add" })}
          className="min-w-28 shrink-0"
        >
          <HugeiconsIcon icon={Add01Icon} />
          Ajouter
        </Button>
      </div>

      {isError && (
        <div className="flex items-center gap-3 border-t px-4 py-3 sm:px-5">
          <p className="min-w-0 flex-1 text-sm text-muted-foreground">
            {ApiError.from(error).message}
          </p>
          <Button
            variant="outline"
            size="sm"
            loading={isRefetching}
            onClick={() => refetch()}
          >
            Réessayer
          </Button>
        </div>
      )}

      {accounts.length > 0 && (
        <ul className="divide-y border-t bg-muted/30">
          {accounts.map((account) => (
            <AccountRow
              key={account.id}
              account={account}
              onDisconnect={() => setLeaving(account)}
            />
          ))}
        </ul>
      )}

      {full && (
        <p className="border-t px-4 py-3 text-xs text-muted-foreground sm:px-5">
          Vous avez atteint la limite de {maxAccounts} comptes. Déconnectez-en
          un pour en ajouter un autre.
        </p>
      )}

      <DisconnectDialog account={leaving} onClose={() => setLeaving(null)} />
      <MailAccountDialog />
    </div>
  );
}

function AccountRow({
  account,
  onDisconnect,
}: {
  account: MailAccount;
  onDisconnect: () => void;
}) {
  const router = useRouter();
  const setActiveAccount = useMailStore((s) => s.setActiveAccount);
  const { reconnect, pending } = useReconnectMailAccount();
  const openAccountDialog = useMailStore((s) => s.openAccountDialog);
  const healthy = account.status === "active";

  function open() {
    setActiveAccount(account.id);
    router.push(APP_ROUTES.mail);
  }

  return (
    <li className="flex flex-col gap-1.5 px-4 py-3.5 sm:px-5">
      <div className="flex items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border bg-card">
          <BrandIcon brand={account.brand.key} />
        </span>
        <div className="grid min-w-0 flex-1 leading-tight">
          <span className="truncate text-sm font-medium">
            {accountLabel(account)}
          </span>
          <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
            <span className="truncate">{account.email}</span>
            <span aria-hidden>·</span>
            {healthy ? (
              <span className="hidden shrink-0 sm:inline">
                {REALTIME[account.realtime]}
              </span>
            ) : (
              <span className="flex shrink-0 items-center gap-1.5 text-system-red-text">
                <span className="size-1.5 rounded-full bg-system-red" />
                Reconnexion nécessaire
              </span>
            )}
          </span>
        </div>
        {!healthy && (
          <Button
            variant="outline"
            size="sm"
            loading={pending}
            onClick={() => reconnect(account)}
          >
            Reconnecter
          </Button>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Options pour ${account.email}`}
                className="text-muted-foreground"
              />
            }
          >
            <HugeiconsIcon icon={MoreHorizontalIcon} />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuItem disabled={!healthy} onClick={open}>
              <HugeiconsIcon icon={Mail01Icon} />
              Ouvrir la boîte
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() =>
                openAccountDialog({ mode: "edit", accountId: account.id })
              }
            >
              <HugeiconsIcon icon={PencilEdit02Icon} />
              Modifier
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={onDisconnect}>
              <HugeiconsIcon icon={Logout01Icon} />
              Déconnecter
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {!healthy && account.lastError && (
        <p className="pl-12 text-xs leading-relaxed text-muted-foreground">
          {account.lastError}
        </p>
      )}
    </li>
  );
}
