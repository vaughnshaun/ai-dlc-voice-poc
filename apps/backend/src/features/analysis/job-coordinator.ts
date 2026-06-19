import { randomUUID } from "node:crypto";
import { ApiError, errorCodes } from "../../lib/policies/errors.js";
import { openAiAnalysisProvider } from "../../lib/providers/analysis-provider-client.js";
import { openAiSttProvider } from "../../lib/providers/stt-provider-client.js";
import { AnalysisService } from "./analysis-service.js";
import type {
  AnalysisJobRecord,
  AnalysisRequestState,
  TranscriptionJobRecord,
  UploadJobRecord
} from "./entities.js";
import { analysisState } from "./session-state-manager.js";
import { TranscriptionService } from "./transcription-service.js";
import { UploadService } from "./upload-service.js";

const uploadService = new UploadService();
const transcriptionService = new TranscriptionService(openAiSttProvider);
const analysisService = new AnalysisService(openAiAnalysisProvider);

export class AnalysisJobCoordinator {
  async createUploadJob(input: {
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    buffer: Buffer;
  }) {
    const session = uploadService.createUploadSession(input);
    const jobId = randomUUID();
    const job: UploadJobRecord = {
      jobId,
      status: "running"
    };
    analysisState.saveUploadJob(jobId, job);

    const sessionRecord = { upload: session };
    analysisState.saveSession(session.uploadId, sessionRecord);

    job.status = "succeeded";
    job.result = uploadService.buildResult(session);
    analysisState.saveUploadJob(jobId, job);
    return { jobId, status: job.status };
  }

  getUploadJob(jobId: string) {
    const job = analysisState.getUploadJob(jobId);
    if (!job) {
      throw new ApiError(404, errorCodes.notFound, "Upload job not found");
    }
    return job;
  }

  async createTranscriptionJob(uploadId: string) {
    const session = analysisState.getSession(uploadId);
    if (!session?.upload) {
      throw new ApiError(404, errorCodes.notFound, "Upload session not found");
    }

    const jobId = randomUUID();
    const job: TranscriptionJobRecord = {
      jobId,
      status: "running",
      uploadId
    };
    analysisState.saveTranscriptionJob(jobId, job);

    void transcriptionService
      .transcribe(session.upload)
      .then((result) => {
        job.status = "succeeded";
        job.result = result;
        session.transcript = result;
        analysisState.saveSession(uploadId, session);
      })
      .catch((error: Error) => {
        job.status = "failed";
        job.error = error.message;
      });

    return { jobId, status: job.status };
  }

  getTranscriptionJob(jobId: string) {
    const job = analysisState.getTranscriptionJob(jobId);
    if (!job) {
      throw new ApiError(404, errorCodes.notFound, "Transcription job not found");
    }
    return job;
  }

  async createAnalysisJob(input: AnalysisRequestState) {
    const session = analysisState.findByTranscriptId(input.transcriptId);
    if (!session?.transcript) {
      throw new ApiError(404, errorCodes.notFound, "Transcript not found");
    }

    const jobId = randomUUID();
    const job: AnalysisJobRecord = {
      jobId,
      status: "running",
      transcriptId: input.transcriptId
    };
    analysisState.saveAnalysisJob(jobId, job);

    void analysisService
      .analyzeTranscript(session.transcript, input.questions)
      .then((result) => {
        job.status = "succeeded";
        job.result = result;
        session.analysis = result;
      })
      .catch((error: Error) => {
        job.status = "failed";
        job.error = error.message;
      });

    return { jobId, status: job.status };
  }

  getAnalysisJob(jobId: string) {
    const job = analysisState.getAnalysisJob(jobId);
    if (!job) {
      throw new ApiError(404, errorCodes.notFound, "Analysis job not found");
    }
    return job;
  }
}

export const analysisCoordinator = new AnalysisJobCoordinator();
