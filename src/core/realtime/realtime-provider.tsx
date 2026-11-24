"use client";

import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { refreshAccessToken } from "@/core/api/client";
import {
  type AppSocket,
  createSocket,
  errorCode,
} from "@/core/realtime/socket";
import type { ServerToClientEvents } from "@/shared/types/realtime";

const SocketContext = createContext<AppSocket | null>(null);

const MAX_RECOVERIES = 3;

export function RealtimeProvider({
  token,
  children,
}: {
  token: string | null;
  children: ReactNode;
}) {
  const [socket] = useState(createSocket);

  useEffect(() => {
    let recoveries = 0;
    let recovering = false;

    const recover = async () => {
      if (recovering || recoveries >= MAX_RECOVERIES) return;
      recovering = true;
      recoveries += 1;
      try {
        if (await refreshAccessToken()) socket.connect();
      } finally {
        recovering = false;
      }
    };

    const onConnect = () => {
      recoveries = 0;
    };
    const onConnectError = (error: Error) => {
      if (errorCode(error) === "UNAUTHORIZED") recover();
    };

    socket.on("connect", onConnect);
    socket.on("connect_error", onConnectError);
    socket.on("session:expired", recover);
    socket.on("session:revoked", recover);
    socket.connect();

    return () => {
      socket.off("connect", onConnect);
      socket.off("connect_error", onConnectError);
      socket.off("session:expired", recover);
      socket.off("session:revoked", recover);
      socket.disconnect();
    };
  }, [socket]);

  const lastToken = useRef(token);
  useEffect(() => {
    if (!token || token === lastToken.current) return;
    lastToken.current = token;
    if (socket.connected) socket.emit("session:refresh", { token });
  }, [token, socket]);

  return (
    <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>
  );
}

export function useSocket() {
  const socket = useContext(SocketContext);
  if (!socket) {
    throw new Error("useSocket doit être utilisé dans <RealtimeProvider>");
  }
  return socket;
}

export function useSocketConnected() {
  const socket = useSocket();
  return useSyncExternalStore(
    (notify) => {
      socket.on("connect", notify);
      socket.on("disconnect", notify);
      return () => {
        socket.off("connect", notify);
        socket.off("disconnect", notify);
      };
    },
    () => socket.connected,
    () => false,
  );
}

export function useSocketEvent<E extends keyof ServerToClientEvents>(
  event: E,
  handler: ServerToClientEvents[E],
) {
  const socket = useSocket();
  const handlerRef = useRef(handler);

  useEffect(() => {
    handlerRef.current = handler;
  });

  useEffect(() => {
    const listener = ((...args: Parameters<ServerToClientEvents[E]>) =>
      (handlerRef.current as (...a: typeof args) => void)(
        ...args,
      )) as ServerToClientEvents[E];
    socket.on(event, listener as never);
    return () => {
      socket.off(event, listener as never);
    };
  }, [socket, event]);
}
