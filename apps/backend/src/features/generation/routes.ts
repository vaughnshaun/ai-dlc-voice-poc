import type { FastifyInstance } from "fastify";
import { apiKeyGuard } from "../../lib/http/api-key-middleware.js";
import { generationCoordinator } from "./job-coordinator.js";
import {
  validateAudioJobCreateRequest,
  validatePromptRequest
} from "./validators.js";

export async function registerGenerationRoutes(server: FastifyInstance): Promise<void> {
  server.post(
    "/api/generation/script-jobs",
    {
      preHandler: apiKeyGuard
    },
    async (request) => {
      const payload = validatePromptRequest(request.body);
      return generationCoordinator.createScriptJob(payload);
    }
  );

  server.get("/api/generation/script-jobs/:jobId", async (request) => {
    const params = request.params as { jobId: string };
    return generationCoordinator.getScriptJob(params.jobId);
  });

  server.post(
    "/api/generation/audio-jobs",
    {
      preHandler: apiKeyGuard
    },
    async (request) => {
      const payload = validateAudioJobCreateRequest(request.body);
      return generationCoordinator.createAudioJob(payload);
    }
  );

  server.get("/api/generation/audio-jobs/:jobId", async (request) => {
    const params = request.params as { jobId: string };
    return generationCoordinator.getAudioJob(params.jobId);
  });

  server.post("/api/generation/audio-jobs/:jobId/retry", async (request) => {
    const params = request.params as { jobId: string };
    return generationCoordinator.retryAudioJob(params.jobId);
  });
}
