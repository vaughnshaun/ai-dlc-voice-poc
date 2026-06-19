import type { ApiErrorBody } from "@voice-metrics/contracts";

export const errorCodes = {
  unauthorized: "UNAUTHORIZED",
  validation: "VALIDATION_ERROR",
  providerUnavailable: "PROVIDER_UNAVAILABLE",
  providerTimeout: "PROVIDER_TIMEOUT",
  fileTooLarge: "FILE_TOO_LARGE",
  unsupportedFormat: "UNSUPPORTED_FORMAT",
  transcriptionError: "TRANSCRIPTION_ERROR",
  analysisError: "ANALYSIS_ERROR",
  generationError: "GENERATION_ERROR",
  audioGenerationError: "AUDIO_GENERATION_ERROR",
  notFound: "NOT_FOUND"
} as const;

export type ErrorCode = (typeof errorCodes)[keyof typeof errorCodes];

export class ApiError extends Error {
  status: number;
  code: ErrorCode;
  retryable: boolean;
  details?: Record<string, unknown>;

  constructor(
    status: number,
    code: ErrorCode,
    message: string,
    options?: { retryable?: boolean; details?: Record<string, unknown> }
  ) {
    super(message);
    this.status = status;
    this.code = code;
    this.retryable = options?.retryable ?? false;
    this.details = options?.details;
  }
}

export function createApiError(
  status: number,
  code: ErrorCode,
  message: string,
  requestId: string,
  options?: { retryable?: boolean; details?: Record<string, unknown> }
): ApiErrorBody {
  return {
    status,
    code,
    message,
    requestId,
    retryable: options?.retryable ?? false,
    details: options?.details
  };
}

export function isRetryableCode(code: ErrorCode): boolean {
  const retryableCodes: ErrorCode[] = [
    errorCodes.providerTimeout,
    errorCodes.providerUnavailable,
    errorCodes.transcriptionError,
    errorCodes.analysisError,
    errorCodes.audioGenerationError,
    errorCodes.generationError
  ];
  return retryableCodes.includes(code);
}
