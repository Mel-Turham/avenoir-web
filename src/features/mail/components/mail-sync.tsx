"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { queryKeys } from "@/core/query/query-keys";
import { useSocket, useSocketEvent } from "@/core/realtime/realtime-provider";

export function MailSync() {
  const queryClient = useQueryClient();
  const socket = useSocket();

  const refreshAccount = (accountId: string) => {
    for (const queryKey of [
      [...queryKeys.mail.lists(), accountId],
      [...queryKeys.mail.lists(), "unified"],
      queryKeys.mail.folders(accountId),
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

  useSocketEvent("mail:received", ({ accountId }) => refreshAccount(accountId));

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
