import type {
  AudioFormat,
  AudioJobResult,
  AudioJobStatusResponse,
  ConversationLength,
  JobStatus,
  Mood,
  ScriptJobStatusResponse,
  ScriptPreview,
  ToneMoodMarker,
  Tone
} from "@voice-metrics/contracts";

export type PromptRequest = {
  prompt: string;
  conversationLength: ConversationLength;
};

export type ApprovedGenerationInput = {
  scriptId: string;
  revisionId: string;
  script: string;
  tone: Tone;
  mood: Mood;
  toneDescription: string;
  moodDescription: string;
  markers: ToneMoodMarker[];
  audioFormat: AudioFormat;
};

export type GenerationSession = {
  scriptId: string;
  preview?: ScriptPreview;
  draftRevisionId?: string;
  approvedInput?: ApprovedGenerationInput;
  audioResult?: AudioJobResult;
};

export type ScriptJobRecord = ScriptJobStatusResponse & {
  request?: PromptRequest;
};

export type AudioJobRecord = AudioJobStatusResponse & {
  request?: ApprovedGenerationInput;
};

export function createScriptJob(jobId: string, request: PromptRequest): ScriptJobRecord {
  return {
    jobId,
    status: "queued",
    request
  };
}

export function createAudioJob(jobId: string, request: ApprovedGenerationInput): AudioJobRecord {
  return {
    jobId,
    status: "queued",
    request
  };
}

export function transitionStatus<T extends { status: JobStatus }>(
  job: T,
  status: JobStatus
): T {
  job.status = status;
  return job;
}
