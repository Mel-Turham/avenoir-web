"use client";

import {
  Add01Icon,
  Alert02Icon,
  InboxIcon,
  Logout01Icon,
  Mail01Icon,
  PencilEdit02Icon,
  Settings02Icon,
  Tick02Icon,
  UnfoldMoreIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { useState } from "react";
import { sileo } from "sileo";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Gmail } from "@/components/ui/svgs/gmail";
import { MicrosoftOutlook } from "@/components/ui/svgs/microsoftOutlook";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ApiError } from "@/core/api/api-error";
import { settingsRoute } from "@/core/config/app-routes";
import { accountLabel } from "@/features/mail/lib/mail";
import {
  useDeleteMailAccount,
  useMailAccounts,
  useMailScope,
} from "@/features/mail/hooks/use-mail-accounts";
import { useInboxUnread } from "@/features/mail/hooks/use-mail-messages";
import { UNIFIED_INBOX, useMailStore } from "@/features/mail/store/mail-store";
import type { MailAccount, MailBrandKey } from "@/features/mail/types";
import { cn } from "@/lib/utils";

export function BrandIcon({
  brand,
  className,
}: {
  brand: MailBrandKey;
  className?: string;
}) {
  if (brand === "outlook" || brand === "microsoft365") {
    return <MicrosoftOutlook className={cn("size-5 shrink-0", className)} />;
  }
  if (brand === "gmail" || brand === "google_workspace") {
    return <Gmail className={cn("size-5 shrink-0", className)} />;
  }
  return (
    <HugeiconsIcon
      icon={Mail01Icon}
      className={cn("size-5 shrink-0 text-muted-foreground", className)}
    />
  );
}

export function AccountSwitcher({ collapsed }: { collapsed: boolean }) {
  const { data } = useMailAccounts();
  const accounts = data?.accounts ?? [];
  const maxAccounts = data?.maxAccounts ?? 0;
  const openAccountDialog = useMailStore((s) => s.openAccountDialog);
  const { unified, account: active } = useMailScope();
  const unread = useInboxUnread(accounts.map((a) => a.id));
  const setActiveAccount = useMailStore((s) => s.setActiveAccount);
  const [leaving, setLeaving] = useState<MailAccount | null>(null);
  const full = accounts.length >= maxAccounts;
  const failing = accounts.some((a) => a.status !== "active");

  if (!active && !unified) return null;

  const label = active ? accountLabel(active) : "Toutes les boîtes";
  const detail = active
    ? active.email
    : `${accounts.length} comptes connectés`;

  const trigger = collapsed ? (
    <Button
      variant="ghost"
      size="icon"
      aria-label={`Compte : ${detail}`}
      className="relative mx-auto"
    />
  ) : (
    <Button
      variant="ghost"
      className="h-auto w-full justify-start gap-2.5 px-2.5 py-2 text-left font-normal data-popup-open:bg-muted"
    />
  );

  return (
    <>
      <DropdownMenu>
        <Tooltip>
          <TooltipTrigger
            disabled={!collapsed}
            render={<DropdownMenuTrigger render={trigger} />}
          >
            {active ? (
              <BrandIcon brand={active.brand.key} />
            ) : (
              <HugeiconsIcon
                icon={InboxIcon}
                className="size-5 shrink-0 text-muted-foreground"
              />
            )}
            {collapsed ? (
              failing && <ErrorDot />
            ) : (
              <>
                <span className="grid min-w-0 flex-1 leading-tight">
                  <span className="truncate text-xs font-medium">
                    {label}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    {detail}
                  </span>
                </span>
                {failing && (
                  <HugeiconsIcon
                    icon={Alert02Icon}
                    className="size-4 text-system-red"
                  />
                )}
                <HugeiconsIcon
                  icon={UnfoldMoreIcon}
                  className="size-4 text-muted-foreground"
                />
              </>
            )}
          </TooltipTrigger>
          <TooltipContent side="right">
            {label} · {detail}
          </TooltipContent>
        </Tooltip>
        <DropdownMenuContent
          side={collapsed ? "right" : "top"}
          align={collapsed ? "end" : "start"}
          className="w-72"
        >
          <DropdownMenuGroup>
            <DropdownMenuLabel className="flex items-center justify-between">
              Comptes mail
              <span className="font-normal tabular-nums">
                {accounts.length}/{maxAccounts}
              </span>
            </DropdownMenuLabel>
            {accounts.length > 1 && (
              <DropdownMenuItem
                onClick={() => setActiveAccount(UNIFIED_INBOX)}
                className="gap-2.5 py-2"
              >
                <HugeiconsIcon
                  icon={InboxIcon}
                  className="size-5 text-muted-foreground"
                />
                <span className="flex-1 truncate text-sm">
                  Toutes les boîtes
                </span>
                {unified && (
                  <HugeiconsIcon icon={Tick02Icon} className="text-primary" />
                )}
              </DropdownMenuItem>
            )}
            {accounts.map((account) => (
              <DropdownMenuItem
                key={account.id}
                onClick={() => setActiveAccount(account.id)}
                className="gap-2.5 py-2"
              >
                <BrandIcon brand={account.brand.key} />
                <span className="grid min-w-0 flex-1 leading-tight">
                  <span className="truncate text-sm">
                    {accountLabel(account)}
                  </span>
                  <span
                    className={cn(
                      "truncate text-xs",
                      account.status === "active"
                        ? "text-muted-foreground"
                        : "text-system-red-text",
                    )}
                  >
                    {account.status === "active"
                      ? account.email
                      : "Reconnexion nécessaire"}
                  </span>
                </span>
                {account.id === active?.id ? (
                  <HugeiconsIcon icon={Tick02Icon} className="text-primary" />
                ) : (
                  unread[account.id] > 0 && (
                    <span className="text-xs font-semibold text-primary tabular-nums">
                      {unread[account.id]}
                    </span>
                  )
                )}
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            disabled={full}
            onClick={() => openAccountDialog({ mode: "add" })}
          >
            <HugeiconsIcon icon={Add01Icon} />
            {full
              ? `Limite de ${maxAccounts} comptes atteinte`
              : "Ajouter un compte"}
          </DropdownMenuItem>
          {active && (
            <DropdownMenuItem
              onClick={() =>
                openAccountDialog({ mode: "edit", accountId: active.id })
              }
            >
              <HugeiconsIcon icon={PencilEdit02Icon} />
              Modifier ce compte
            </DropdownMenuItem>
          )}
          <DropdownMenuItem
            render={<Link href={settingsRoute("integrations")} />}
          >
            <HugeiconsIcon icon={Settings02Icon} />
            Gérer les comptes
          </DropdownMenuItem>
          {active && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                onClick={() => setLeaving(active)}
              >
                <HugeiconsIcon icon={Logout01Icon} />
                <span className="truncate">Déconnecter {active.email}</span>
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <DisconnectDialog account={leaving} onClose={() => setLeaving(null)} />
    </>
  );
}

function ErrorDot() {
  return (
    <span
      aria-hidden
      className="absolute top-1.5 right-1.5 size-2 rounded-full bg-system-red ring-2 ring-background"
    />
  );
}

export function DisconnectDialog({
  account,
  onClose,
}: {
  account: MailAccount | null;
  onClose: () => void;
}) {
  const deleteAccount = useDeleteMailAccount();

  return (
    <Dialog
      open={Boolean(account)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>Déconnecter ce compte ?</DialogTitle>
          <DialogDescription>
            {account?.email} ne sera plus accessible depuis Avenoir. Vos
            e-mails restent intacts chez votre fournisseur, vous pourrez le
            reconnecter à tout moment.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Annuler
          </Button>
          <Button
            variant="destructive"
            loading={deleteAccount.isPending}
            onClick={() => {
              if (!account) return;
              deleteAccount.mutate(account.id, {
                onSuccess: () => {
                  sileo.success({
                    title: "Compte déconnecté",
                    description: account.email,
                  });
                  onClose();
                },
                onError: (error) =>
                  sileo.error({
                    title: "Déconnexion impossible",
                    description: ApiError.from(error).message,
                  }),
              });
            }}
          >
            Déconnecter
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
