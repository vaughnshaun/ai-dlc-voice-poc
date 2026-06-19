import {
  audioJobCreateRequestSchema,
  promptRequestSchema
} from "@voice-metrics/contracts";
import { ApiError, errorCodes } from "../../lib/policies/errors.js";
import {
  deriveRevisionId,
  deriveExpressiveStyleFromScript,
  validateMarkersAgainstScript
} from "./script-format.js";

export function validatePromptRequest(payload: unknown) {
  const result = promptRequestSchema.safeParse(payload);
  if (!result.success) {
    throw new ApiError(400, errorCodes.validation, result.error.issues[0]?.message ?? "Invalid prompt");
  }
  return result.data;
}

export function validateAudioJobCreateRequest(payload: unknown) {
  const result = audioJobCreateRequestSchema.safeParse(payload);
  if (!result.success) {
    throw new ApiError(400, errorCodes.validation, result.error.issues[0]?.message ?? "Invalid audio request");
  }

  const expectedRevisionId = deriveRevisionId(result.data.script);
  if (result.data.revisionId !== expectedRevisionId) {
    throw new ApiError(
      409,
      errorCodes.validation,
      "Submitted script revision is stale. Refresh the script draft against the latest text before generating audio."
    );
  }

  try {
    const derivedStyle = deriveExpressiveStyleFromScript(result.data.script);
    validateMarkersAgainstScript(result.data.script, derivedStyle.markers);

    return {
      ...result.data,
      ...derivedStyle
    };
  } catch (error) {
    throw new ApiError(
      400,
      errorCodes.validation,
      error instanceof Error
        ? error.message
        : "The script could not be interpreted well enough to derive audio behavior."
    );
  }
}
