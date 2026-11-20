import type { ApiRoute } from "@/core/api/api-routes";

export type HttpMethod = "get" | "post" | "put" | "patch" | "delete";

type IsNever<T> = [T] extends [never] ? true : false;

export type Endpoint<
  TResponse,
  TBody = never,
  TParams = never,
  TQuery = never,
> = {
  method: HttpMethod;
  path: IsNever<TParams> extends true ? ApiRoute : (params: TParams) => string;
  auth: boolean;
  readonly types?: {
    response: TResponse;
    body: TBody;
    params: TParams;
    query: TQuery;
  };
};

export type AnyEndpoint = Endpoint<unknown, unknown, unknown, unknown>;

export type EndpointResponse<E> =
  E extends Endpoint<infer R, infer _B, infer _P, infer _Q> ? R : never;

type Prettify<T> = { [K in keyof T]: T[K] } & {};

export type EndpointArgs<E> =
  E extends Endpoint<infer _R, infer B, infer P, infer Q>
    ? Prettify<
        (IsNever<B> extends true ? unknown : { body: B }) &
          (IsNever<P> extends true ? unknown : { params: P }) &
          (IsNever<Q> extends true ? unknown : { query?: Q })
      >
    : never;

type RequestOptions = {
  signal?: AbortSignal;
  onUploadProgress?: (fraction: number) => void;
};

export type RequestArgs<E> = keyof EndpointArgs<E> extends never
  ? [args?: RequestOptions]
  : [args: EndpointArgs<E> & RequestOptions];

export const endpoint =
  <TResponse, TBody = never, TParams = never, TQuery = never>() =>
  (
    method: HttpMethod,
    path: Endpoint<TResponse, TBody, TParams, TQuery>["path"],
    options: { auth?: boolean } = {},
  ): Endpoint<TResponse, TBody, TParams, TQuery> => ({
    method,
    path,
    auth: options.auth ?? true,
  });
