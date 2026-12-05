"use client";

import { Mail01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { sileo } from "sileo";
import { APP_ROUTES } from "@/core/config/app-routes";
import { queryKeys } from "@/core/query/query-keys";
import { useSocket, useSocketEvent } from "@/core/realtime/realtime-provider";
import { SenderAvatar } from "@/features/mail/components/sender-avatar";
import { addressLabel } from "@/features/mail/lib/mail";
import { useMailStore } from "@/features/mail/store/mail-store";
import type { MailSummary } from "@/features/mail/types";
import { playNotificationSound } from "@/features/notifications/lib/notification-sound";

function MailPopup({ message }: { message: MailSummary }) {
  return (
    <span className="flex items-start gap-2.5 text-left">
      <SenderAvatar address={message.from} logo={message.senderLogo} />
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="truncate text-sm font-medium text-foreground">
          {addressLabel(message.from)}
        </span>
        <span className="truncate text-sm text-foreground">
          {message.subject || "(Sans objet)"}
        </span>
        {message.preview && (
          <span className="line-clamp-2 text-xs opacity-80">
            {message.preview}
          </span>
        )}
      </span>
    </span>
  );
}

export function MailSync() {
  const queryClient = useQueryClient();
  const socket = useSocket();
  const router = useRouter();
  const pathname = usePathname();
  const setActiveAccount = useMailStore((s) => s.setActiveAccount);

  const refreshAccount = (accountId: string) => {
    for (const queryKey of [
      [...queryKeys.mail.lists(), accountId],
      [...queryKeys.mail.lists(), "unified"],
      queryKeys.mail.folders(accountId),
      [...queryKeys.mail.threads(), accountId],
    ]) {
      queryClient.invalidateQueries({ queryKey });
    }
  };

  useEffect(() => {
    const onReconnect = () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.mail.all });
    socket.io.on("reconnect", onReconnect);
    return () => {
      socket.io.off("reconnect", onReconnect);
    };
  }, [socket, queryClient]);

  useSocketEvent("mail:received", ({ accountId, message }) => {
    refreshAccount(accountId);
    if (message.isRead || message.isDraft) return;
    if (pathname?.startsWith(APP_ROUTES.mail)) return;
    playNotificationSound();
    sileo.show({
      title: "Nouvel e-mail",
      description: <MailPopup message={message} />,
      icon: <HugeiconsIcon icon={Mail01Icon} className="size-3.5" />,
      fill:
        getComputedStyle(document.documentElement)
          .getPropertyValue("--card")
          .trim() || undefined,
      styles: {
        title: "normal-case! text-primary!",
        badge: "bg-primary/15! text-primary!",
        button: "bg-primary/12! text-primary! hover:bg-primary/20!",
        description: "text-left! text-muted-foreground!",
      },
      duration: 7000,
      button: {
        title: "Lire",
        onClick: () => {
          setActiveAccount(accountId);
          router.push(APP_ROUTES.mail);
        },
      },
    });
  });

  useSocketEvent("mail:changed", ({ accountId, ids, removed }) => {
    refreshAccount(accountId);
    for (const messageId of [...ids, ...removed]) {
      queryClient.invalidateQueries({
        queryKey: [...queryKeys.mail.messages(), accountId, messageId],
      });
    }
  });

  return null;
}
