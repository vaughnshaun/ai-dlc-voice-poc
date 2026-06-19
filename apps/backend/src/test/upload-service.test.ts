import { describe, expect, it } from "vitest";
import { UploadService } from "../features/analysis/upload-service.js";

describe("UploadService", () => {
  it("builds an accepted upload result", () => {
    const service = new UploadService();
    const session = service.createUploadSession({
      fileName: "call.mp3",
      mimeType: "audio/mpeg",
      sizeBytes: 2048,
      buffer: Buffer.from("abc")
    });

    expect(service.buildResult(session).accepted).toBe(true);
  });
});
