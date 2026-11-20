export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api/v1"
).replace(/\/$/, "");

const apiOrigin = () => {
  try {
    return new URL(API_URL).origin;
  } catch {
    return "http://localhost:8080";
  }
};

export const SOCKET_URL = (
  process.env.NEXT_PUBLIC_SOCKET_URL ?? apiOrigin()
).replace(/\/$/, "");

export const SOCKET_PATH = "/socket.io";
