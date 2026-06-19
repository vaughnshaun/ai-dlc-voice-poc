import type {
  AnalysisJobResult,
  AnalysisJobStatusResponse,
  TranscriptLine,
  TranscriptionJobResult,
  TranscriptionJobStatusResponse,
  UploadJobResult,
  UploadJobStatusResponse
} from "@voice-metrics/contracts";

export type UploadSession = {
  uploadId: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  buffer: Buffer;
};

export type TranscriptSnapshot = TranscriptionJobResult;

export type AnalysisRequestState = {
  transcriptId: string;
  questions: string[];
};

export type AnalysisSession = {
  upload?: UploadSession;
  transcript?: TranscriptSnapshot;
  analysis?: AnalysisJobResult;
};

export type UploadJobRecord = UploadJobStatusResponse & {
  result?: UploadJobResult;
  sessionKey?: string;
};

export type TranscriptionJobRecord = TranscriptionJobStatusResponse & {
  uploadId?: string;
};

export type AnalysisJobRecord = AnalysisJobStatusResponse & {
  transcriptId?: string;
};

export function linesToText(lines: TranscriptLine[]): string {
  return lines.map((line) => `${line.speaker}: ${line.text}`).join("\n");
}
