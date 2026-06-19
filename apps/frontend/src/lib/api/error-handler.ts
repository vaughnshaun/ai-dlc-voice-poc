import type { ApiErrorBody } from "@voice-metrics/contracts";

export function normalizeApiError(error: unknown): {
  message: string;
  retryable: boolean;
} {
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return {
      message: error.message,
      retryable:
        "retryable" in error && typeof error.retryable === "boolean"
          ? error.retryable
          : false
    };
  }

  const payload = error as Partial<ApiErrorBody> | undefined;
  return {
    message: payload?.message ?? "Unexpected error",
    retryable: payload?.retryable ?? false
  };
}
