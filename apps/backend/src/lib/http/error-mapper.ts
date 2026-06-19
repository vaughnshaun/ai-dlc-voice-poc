import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { ApiError, createApiError, errorCodes, isRetryableCode } from "../policies/errors.js";
import { uploadTooLargeMessage } from "../../features/analysis/validators.js";
import { logError } from "./logger.js";

export function registerErrorHandler(server: FastifyInstance): void {
  server.setErrorHandler(
    (error: Error, request: FastifyRequest, reply: FastifyReply): void => {
      const fastifyError = error as Error & { code?: string };

      if (fastifyError.code === "FST_ERR_CTP_BODY_TOO_LARGE") {
        const payload = createApiError(
          413,
          errorCodes.fileTooLarge,
          uploadTooLargeMessage,
          request.requestId,
          { retryable: false }
        );
        logError(payload);
        void reply.status(413).send(payload);
        return;
      }

      if (error instanceof ApiError) {
        const payload = createApiError(
          error.status,
          error.code,
          error.message,
          request.requestId,
          {
            retryable: error.retryable || isRetryableCode(error.code),
            details: error.details
          }
        );
        logError(payload);
        void reply.status(error.status).send(payload);
        return;
      }

      const payload = createApiError(
        500,
        errorCodes.providerUnavailable,
        error.message || "Unexpected server error",
        request.requestId,
        { retryable: false }
      );
      logError(payload);
      void reply.status(500).send(payload);
    }
  );
}
