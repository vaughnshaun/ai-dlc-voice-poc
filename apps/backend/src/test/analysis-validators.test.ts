import { describe, expect, it } from "vitest";
import {
  validateAnalysisRequest,
  validateTranscriptionRequest,
  validateUploadMetadata
} from "../features/analysis/validators.js";

describe("analysis validators", () => {
  it("enforces supported audio types", () => {
    expect(() =>
      validateUploadMetadata({
        fileName: "call.txt",
        mimeType: "text/plain",
        sizeBytes: 100
      })
    ).toThrow(/Unsupported/);
  });

  it("accepts question sets up to five items", () => {
    const result = validateAnalysisRequest({
      transcriptId: "10b6a63d-580c-4403-8175-709489f8cc84",
      questions: ["One question?"]
    });

    expect(result.questions).toHaveLength(1);
  });

  it("rejects transcription requests without an upload id", () => {
    expect(() => validateTranscriptionRequest({})).toThrow(/invalid transcription request|required/i);
  });
});
