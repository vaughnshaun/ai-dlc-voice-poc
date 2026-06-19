import { describe, expect, it } from "vitest";
import { TranscriptionService } from "../features/analysis/transcription-service.js";

describe("TranscriptionService", () => {
  it("creates transcript output and preserves warnings when confidence is low", async () => {
    const service = new TranscriptionService({
      transcribe: async () => ({
        transcriptText: "Speaker A: Hello",
        confidence: 0.7,
        lines: [{ speaker: "Speaker A", text: "Hello", confidence: 0.7 }]
      })
    });

    const result = await service.transcribe({
      uploadId: "upload-id",
      fileName: "call.mp3",
      mimeType: "audio/mpeg",
      sizeBytes: 100,
      buffer: Buffer.from("abc")
    });

    expect(result.warning).toMatch(/Confidence is low/);
  });
});
