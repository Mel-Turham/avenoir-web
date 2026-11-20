"use client";

import { useEffect } from "react";
import { useSocket, useSocketEvent } from "@/core/realtime/realtime-provider";
import { emitWithAck } from "@/core/realtime/socket";
import { usePresenceStore } from "@/features/chat/lib/presence-store";
import type { ApiPresence } from "@/shared/types/realtime";
import { useAppStore } from "@/store/app-store";

export function PresenceSync() {
  const socket = useSocket();
  const workspaceId = useAppStore((s) => s.activeWorkspaceId);
  const setMany = usePresenceStore((s) => s.setMany);
  const setOne = usePresenceStore((s) => s.setOne);
  const clear = usePresenceStore((s) => s.clear);

  useEffect(() => {
    const load = () => {
      emitWithAck<ApiPresence[]>(socket, "presence:workspace", { workspaceId })
        .then(setMany)
        .catch(() => undefined);
    };
    if (socket.connected) load();
    socket.on("connect", load);
    return () => {
      socket.off("connect", load);
    };
  }, [socket, workspaceId, setMany]);

  useEffect(() => clear, [clear]);

  useSocketEvent("presence", setOne);

  return null;
}
