import axios, { isAxiosError } from "axios";
import { ApiError } from "@/core/api/api-error";
import type { ApiRoute } from "@/core/api/api-routes";
import type {
  EndpointResponse,
  HttpMethod,
  RequestArgs,
} from "@/core/api/endpoint";
import { API_URL } from "@/core/config/env";

type AuthBridge = {
  getAccessToken: () => string | null;
  refreshSession: () => Promise<string | null>;
};

type RequestableEndpoint = {
  method: HttpMethod;
  path: string | ((params: never) => string);
  auth: boolean;
};

let authBridge: AuthBridge = {
  getAccessToken: () => null,
  refreshSession: async () => null,
};

export const configureApiAuth = (bridge: AuthBridge) => {
  authBridge = bridge;
};

export const getAccessToken = () => authBridge.getAccessToken();

let refreshing: Promise<string | null> | null = null;

export const refreshAccessToken = () => {
  refreshing ??= authBridge.refreshSession().finally(() => {
    refreshing = null;
  });
  return refreshing;
};

const freshToken = (sentWith: string | null) => {
  const current = authBridge.getAccessToken();
  return current && current !== sentWith
    ? Promise.resolve(current)
    : refreshAccessToken();
};

export const http = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  timeout: 20_000,
});

export async function apiRequest<E extends RequestableEndpoint>(
  endpoint: E,
  ...[args]: RequestArgs<E>
): Promise<EndpointResponse<E>> {
  const options = (args ?? {}) as {
    body?: unknown;
    params?: never;
    query?: Record<string, unknown>;
    signal?: AbortSignal;
    onUploadProgress?: (fraction: number) => void;
  };
  const { onUploadProgress } = options;
  const url =
    typeof endpoint.path === "function"
      ? endpoint.path(options.params as never)
      : endpoint.path;

  const send = (token: string | null) =>
    http.request<EndpointResponse<E>>({
      method: endpoint.method,
      url,
      data: options.body,
      params: options.query,
      signal: options.signal,
      onUploadProgress: onUploadProgress
        ? (event) =>
            onUploadProgress(event.total ? event.loaded / event.total : 0)
        : undefined,
      headers:
        endpoint.auth && token ? { Authorization: `Bearer ${token}` } : {},
    });

  const sentWith = authBridge.getAccessToken();
  try {
    const response = await send(sentWith);
    return response.data;
  } catch (error) {
    if (
      endpoint.auth &&
      isAxiosError(error) &&
      error.response?.status === 401
    ) {
      const token = await freshToken(sentWith);
      if (token) {
        try {
          return (await send(token)).data;
        } catch (retryError) {
          throw ApiError.from(retryError);
        }
      }
    }
    throw ApiError.from(error);
  }
}

export const apiUrl = (path: ApiRoute) => `${API_URL}${path}`;
