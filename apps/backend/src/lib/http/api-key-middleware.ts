import type { FastifyReply, FastifyRequest } from "fastify";
import { ApiError, errorCodes } from "../policies/errors.js";

export async function apiKeyGuard(
  request: FastifyRequest,
  _reply: FastifyReply
): Promise<void> {
  const configuredKey = process.env.GENERATION_API_KEY?.trim();
  if (!configuredKey) {
    return;
  }

  const providedKey = request.headers["x-api-key"]?.toString();
  if (providedKey !== configuredKey) {
    throw new ApiError(401, errorCodes.unauthorized, "Missing or invalid API key");
  }
}
