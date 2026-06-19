import type { AudioJobRecord, GenerationSession, ScriptJobRecord } from "./entities.js";

export class GenerationSessionStateManager {
  private sessions = new Map<string, GenerationSession>();
  private scriptJobs = new Map<string, ScriptJobRecord>();
  private audioJobs = new Map<string, AudioJobRecord>();

  saveSession(session: GenerationSession): void {
    this.sessions.set(session.scriptId, session);
  }

  getSession(scriptId: string): GenerationSession | undefined {
    return this.sessions.get(scriptId);
  }

  saveDraftRevision(scriptId: string, revisionId: string): void {
    const session = this.sessions.get(scriptId);
    if (!session) {
      return;
    }

    session.draftRevisionId = revisionId;
    this.sessions.set(scriptId, session);
  }

  saveScriptJob(job: ScriptJobRecord): void {
    this.scriptJobs.set(job.jobId, job);
  }

  getScriptJob(jobId: string): ScriptJobRecord | undefined {
    return this.scriptJobs.get(jobId);
  }

  saveAudioJob(job: AudioJobRecord): void {
    this.audioJobs.set(job.jobId, job);
  }

  getAudioJob(jobId: string): AudioJobRecord | undefined {
    return this.audioJobs.get(jobId);
  }
}

export const generationState = new GenerationSessionStateManager();
