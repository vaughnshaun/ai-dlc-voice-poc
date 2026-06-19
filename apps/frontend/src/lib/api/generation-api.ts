import type {
  AudioJobCreateRequest,
  AudioJobCreateResponse,
  AudioJobStatusResponse,
  PromptRequest,
  ScriptJobCreateResponse,
  ScriptJobStatusResponse
} from "@voice-metrics/contracts";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000";

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...(init?.headers ?? {})
    }
  });
  if (!response.ok) {
    throw await response.json();
  }
  return response.json();
}

export function createScriptJob(payload: PromptRequest): Promise<ScriptJobCreateResponse> {
  return requestJson("/api/generation/script-jobs", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function getScriptJob(jobId: string): Promise<ScriptJobStatusResponse> {
  return requestJson(`/api/generation/script-jobs/${jobId}`);
}

export function createAudioJob(
  payload: AudioJobCreateRequest
): Promise<AudioJobCreateResponse> {
  return requestJson("/api/generation/audio-jobs", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function getAudioJob(jobId: string): Promise<AudioJobStatusResponse> {
  return requestJson(`/api/generation/audio-jobs/${jobId}`);
}

export function retryAudioJob(jobId: string): Promise<AudioJobCreateResponse> {
  return requestJson(`/api/generation/audio-jobs/${jobId}/retry`, {
    method: "POST"
  });
}
