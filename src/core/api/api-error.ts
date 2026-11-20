import { isAxiosError } from "axios";
import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import type { ApiErrorBody, ApiErrorDetail } from "@/shared/types/api";

const NETWORK_MESSAGE =
  "Impossible de joindre le serveur. Vérifiez votre connexion.";
const FALLBACK_MESSAGE = "Une erreur inattendue est survenue.";

export class ApiError extends Error {
  readonly status: number;
  readonly errors: ApiErrorDetail[];

  constructor(status: number, message: string, errors: ApiErrorDetail[] = []) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }

  get isNetworkError() {
    return this.status === 0;
  }

  static from(error: unknown): ApiError {
    if (error instanceof ApiError) return error;
    if (isAxiosError<ApiErrorBody>(error)) {
      if (!error.response) return new ApiError(0, NETWORK_MESSAGE);
      const body = error.response.data;
      return new ApiError(
        error.response.status,
        body?.message ?? FALLBACK_MESSAGE,
        body?.errors ?? [],
      );
    }
    return new ApiError(-1, FALLBACK_MESSAGE);
  }
}

export const isApiError = (error: unknown, status?: number) =>
  error instanceof ApiError &&
  (status === undefined || error.status === status);

export const applyFieldErrors = <T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields: readonly Path<T>[],
) => {
  if (!(error instanceof ApiError)) return false;
  let applied = false;
  for (const detail of error.errors) {
    const field = fields.find((name) => name === detail.field);
    if (!field) continue;
    setError(field, { type: "server", message: detail.message });
    applied = true;
  }
  return applied;
};
