import {
  analysisJobCreateRequestSchema,
  transcriptionJobCreateRequestSchema,
  uploadJobCreateRequestSchema
} from "@voice-metrics/contracts";
import { ApiError, errorCodes } from "../../lib/policies/errors.js";

const supportedMimeTypes = ["audio/mpeg", "audio/mp3", "audio/wav", "audio/x-wav", "audio/mp4", "audio/webm"];
export const maxUploadFileSizeBytes = 50 * 1024 * 1024;
export const maxUploadRequestBodyBytes = Math.ceil(maxUploadFileSizeBytes * (4 / 3)) + 1024 * 1024;
export const uploadTooLargeMessage = "Audio uploads are limited to 50 MB";

export function validateUploadMetadata(payload: unknown) {
  const result = uploadJobCreateRequestSchema.safeParse(payload);
  if (!result.success) {
    throw new ApiError(400, errorCodes.validation, result.error.issues[0]?.message ?? "Invalid upload metadata");
  }

  if (!supportedMimeTypes.includes(result.data.mimeType)) {
    throw new ApiError(400, errorCodes.unsupportedFormat, "Unsupported audio format");
  }

  if (result.data.sizeBytes > maxUploadFileSizeBytes) {
    throw new ApiError(400, errorCodes.fileTooLarge, uploadTooLargeMessage);
  }

  return result.data;
}

export function validateAnalysisRequest(payload: unknown) {
  const result = analysisJobCreateRequestSchema.safeParse(payload);
  if (!result.success) {
    throw new ApiError(400, errorCodes.validation, result.error.issues[0]?.message ?? "Invalid analysis request");
  }
  return result.data;
}

export function validateTranscriptionRequest(payload: unknown) {
  const result = transcriptionJobCreateRequestSchema.safeParse(payload);
  if (!result.success) {
    throw new ApiError(
      400,
      errorCodes.validation,
      result.error.issues[0]?.message ?? "Invalid transcription request"
    );
  }
  return result.data;
}
