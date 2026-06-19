import type { FastifyInstance } from "fastify";
import { apiKeyGuard } from "../../lib/http/api-key-middleware.js";
import { buildExportText } from "./export-service.js";
import { analysisCoordinator } from "./job-coordinator.js";
import {
  maxUploadRequestBodyBytes,
  validateAnalysisRequest,
  validateTranscriptionRequest,
  validateUploadMetadata
} from "./validators.js";

export async function registerAnalysisRoutes(server: FastifyInstance): Promise<void> {
  server.post(
    "/api/analysis/upload-jobs",
    {
      // Allow the documented 50 MB audio cap plus base64/JSON overhead on this route.
      bodyLimit: maxUploadRequestBodyBytes,
      preHandler: apiKeyGuard
    },
    async (request) => {
      const metadata = validateUploadMetadata(request.body);
      const body = request.body as typeof metadata & { fileContentBase64?: string };
      return analysisCoordinator.createUploadJob({
        ...metadata,
        buffer: body.fileContentBase64 ? Buffer.from(body.fileContentBase64, "base64") : Buffer.alloc(0)
      });
    }
  );

  server.get("/api/analysis/upload-jobs/:jobId", async (request) => {
    const params = request.params as { jobId: string };
    return analysisCoordinator.getUploadJob(params.jobId);
  });

  server.post(
    "/api/analysis/transcription-jobs",
    {
      preHandler: apiKeyGuard
    },
    async (request) => {
      const payload = validateTranscriptionRequest(request.body);
      return analysisCoordinator.createTranscriptionJob(payload.uploadId);
    }
  );

  server.get("/api/analysis/transcription-jobs/:jobId", async (request) => {
    const params = request.params as { jobId: string };
    return analysisCoordinator.getTranscriptionJob(params.jobId);
  });

  server.post(
    "/api/analysis/analysis-jobs",
    {
      preHandler: apiKeyGuard
    },
    async (request) => {
      const payload = validateAnalysisRequest(request.body);
      return analysisCoordinator.createAnalysisJob(payload);
    }
  );

  server.get("/api/analysis/analysis-jobs/:jobId", async (request) => {
    const params = request.params as { jobId: string };
    return analysisCoordinator.getAnalysisJob(params.jobId);
  });

  server.get("/api/analysis/analysis-jobs/:jobId/export", async (request, reply) => {
    const params = request.params as { jobId: string };
    const job = analysisCoordinator.getAnalysisJob(params.jobId);
    return reply.type("text/plain").send(buildExportText(job.result!));
  });
}
