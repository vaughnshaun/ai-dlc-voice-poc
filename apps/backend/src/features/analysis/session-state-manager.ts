import type {
  AnalysisJobRecord,
  AnalysisSession,
  TranscriptionJobRecord,
  UploadJobRecord
} from "./entities.js";

export class AnalysisSessionStateManager {
  private sessions = new Map<string, AnalysisSession>();
  private uploadJobs = new Map<string, UploadJobRecord>();
  private transcriptionJobs = new Map<string, TranscriptionJobRecord>();
  private analysisJobs = new Map<string, AnalysisJobRecord>();

  saveSession(key: string, session: AnalysisSession): void {
    this.sessions.set(key, session);
  }

  getSession(key: string): AnalysisSession | undefined {
    return this.sessions.get(key);
  }

  findByTranscriptId(transcriptId: string): AnalysisSession | undefined {
    return Array.from(this.sessions.values()).find((session) => session.transcript?.transcriptId === transcriptId);
  }

  saveUploadJob(jobId: string, job: UploadJobRecord): void {
    this.uploadJobs.set(jobId, job);
  }

  getUploadJob(jobId: string): UploadJobRecord | undefined {
    return this.uploadJobs.get(jobId);
  }

  saveTranscriptionJob(jobId: string, job: TranscriptionJobRecord): void {
    this.transcriptionJobs.set(jobId, job);
  }

  getTranscriptionJob(jobId: string): TranscriptionJobRecord | undefined {
    return this.transcriptionJobs.get(jobId);
  }

  saveAnalysisJob(jobId: string, job: AnalysisJobRecord): void {
    this.analysisJobs.set(jobId, job);
  }

  getAnalysisJob(jobId: string): AnalysisJobRecord | undefined {
    return this.analysisJobs.get(jobId);
  }
}

export const analysisState = new AnalysisSessionStateManager();
