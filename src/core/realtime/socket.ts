import { io, type Socket } from "socket.io-client";
import { ApiError } from "@/core/api/api-error";
import { getAccessToken } from "@/core/api/client";
import { SOCKET_PATH, SOCKET_URL } from "@/core/config/env";
import type {
  AckResponse,
  ClientEventName,
  ClientToServerEvents,
  ServerToClientEvents,
} from "@/shared/types/realtime";

export type AppSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

const ACK_TIMEOUT_MS = 10_000;
const DISCONNECTED = "Connexion temps réel indisponible.";

export const createSocket = (): AppSocket =>
  io(SOCKET_URL, {
    path: SOCKET_PATH,
    autoConnect: false,
    withCredentials: true,
    transports: ["websocket", "polling"],
    auth: (callback) => callback({ token: getAccessToken() }),
  });

export async function emitWithAck<T>(
  socket: AppSocket,
  event: ClientEventName,
  payload: unknown,
): Promise<T> {
  if (!socket.connected) throw new ApiError(0, DISCONNECTED);
  let response: AckResponse<T>;
  try {
    response = (await socket
      .timeout(ACK_TIMEOUT_MS)
      .emitWithAck(event, payload)) as AckResponse<T>;
  } catch {
    throw new ApiError(0, DISCONNECTED);
  }
  if (!response.ok) {
    throw new ApiError(
      response.error.status,
      response.error.message,
      response.error.errors ?? [],
    );
  }
  return response.data;
}

export const errorCode = (error: Error) =>
  (error as Error & { data?: { code?: string } }).data?.code;
