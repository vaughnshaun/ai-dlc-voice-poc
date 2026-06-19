import { randomUUID } from "node:crypto";
import { ApiError, errorCodes } from "../../lib/policies/errors.js";
import { openAiGenerationProvider } from "../../lib/providers/provider-client.js";
import { AudioService } from "./audio-service.js";
import {
  createAudioJob,
  createScriptJob,
  transitionStatus,
  type ApprovedGenerationInput
} from "./entities.js";
import { GenerationService } from "./generation-service.js";
import { generationState } from "./session-state-manager.js";

const generationService = new GenerationService(openAiGenerationProvider);
const audioService = new AudioService(openAiGenerationProvider);

export class GenerationJobCoordinator {
  async createScriptJob(request: { prompt: string; conversationLength: "short" | "medium" | "long" }) {
    const jobId = randomUUID();
    const job = createScriptJob(jobId, request);
    generationState.saveScriptJob(job);
    transitionStatus(job, "running");

    void generationService
      .createPreview(request)
      .then((preview) => {
        job.result = preview;
        transitionStatus(job, "succeeded");
        generationState.saveSession({
          scriptId: preview.scriptId,
          preview,
          draftRevisionId: preview.revisionId
        });
      })
      .catch((error: Error) => {
        job.error = error.message;
        transitionStatus(job, "failed");
      });

    return {
      jobId,
      status: job.status
    };
  }

  getScriptJob(jobId: string) {
    const job = generationState.getScriptJob(jobId);
    if (!job) {
      throw new ApiError(404, errorCodes.notFound, "Script job not found");
    }
    return job;
  }

  async createAudioJob(request: ApprovedGenerationInput) {
    const session = generationState.getSession(request.scriptId);
    if (!session?.preview) {
      throw new ApiError(404, errorCodes.notFound, "Script preview not found");
    }

    const jobId = randomUUID();
    const job = createAudioJob(jobId, request);
    generationState.saveAudioJob(job);
    session.approvedInput = request;
    session.draftRevisionId = request.revisionId;
    transitionStatus(job, "running");

    void audioService
      .createAudio(request)
      .then((result) => {
        job.result = result;
        transitionStatus(job, "succeeded");
        session.audioResult = result;
        generationState.saveSession(session);
      })
      .catch((error: Error) => {
        job.error = error.message;
        transitionStatus(job, "failed");
      });

    return {
      jobId,
      status: job.status
    };
  }

  getAudioJob(jobId: string) {
    const job = generationState.getAudioJob(jobId);
    if (!job) {
      throw new ApiError(404, errorCodes.notFound, "Audio job not found");
    }
    return job;
  }

  async retryAudioJob(jobId: string) {
    const existing = generationState.getAudioJob(jobId);
    if (!existing?.request) {
      throw new ApiError(404, errorCodes.notFound, "Retry target not found");
    }

    const session = generationState.getSession(existing.request.scriptId);
    if (!session?.approvedInput) {
      throw new ApiError(404, errorCodes.notFound, "Approved generation snapshot not found");
    }

    return this.createAudioJob(session.approvedInput);
  }
}

export const generationCoordinator = new GenerationJobCoordinator();
