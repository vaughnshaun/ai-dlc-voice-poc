import type {
  AnalysisJobCreateRequest,
  AnalysisJobStatusResponse,
  TranscriptionJobStatusResponse,
  UploadJobStatusResponse
} from "@voice-metrics/contracts";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000";
const BASE64_CHUNK_SIZE = 0x8000;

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

export function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const binaryChunks: string[] = [];

  for (let index = 0; index < bytes.length; index += BASE64_CHUNK_SIZE) {
    const chunk = bytes.subarray(index, index + BASE64_CHUNK_SIZE);
    binaryChunks.push(String.fromCharCode(...chunk));
  }

  return btoa(binaryChunks.join(""));
}

export async function createUploadJob(file: File): Promise<{ jobId: string; status: string }> {
  const buffer = await file.arrayBuffer();
  return requestJson("/api/analysis/upload-jobs", {
    method: "POST",
    body: JSON.stringify({
      fileName: file.name,
      mimeType: file.type || "audio/mpeg",
      sizeBytes: file.size,
      fileContentBase64: arrayBufferToBase64(buffer)
    })
  });
}

export function getUploadJob(jobId: string): Promise<UploadJobStatusResponse> {
  return requestJson(`/api/analysis/upload-jobs/${jobId}`);
}

export function createTranscriptionJob(uploadId: string): Promise<{ jobId: string; status: string }> {
  return requestJson("/api/analysis/transcription-jobs", {
    method: "POST",
    body: JSON.stringify({ uploadId })
  });
}

export function getTranscriptionJob(jobId: string): Promise<TranscriptionJobStatusResponse> {
  return requestJson(`/api/analysis/transcription-jobs/${jobId}`);
}

export function createAnalysisJob(
  payload: AnalysisJobCreateRequest
): Promise<{ jobId: string; status: string }> {
  return requestJson("/api/analysis/analysis-jobs", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function getAnalysisJob(jobId: string): Promise<AnalysisJobStatusResponse> {
  return requestJson(`/api/analysis/analysis-jobs/${jobId}`);
}

export async function exportAnalysis(jobId: string): Promise<string> {
  const response = await fetch(`${API_URL}/api/analysis/analysis-jobs/${jobId}/export`);
  if (!response.ok) {
    throw new Error("Export failed");
  }
  return response.text();
}
