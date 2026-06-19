import { randomUUID } from "node:crypto";
import type { UploadJobResult } from "@voice-metrics/contracts";
import type { UploadSession } from "./entities.js";

export class UploadService {
  createUploadSession(metadata: {
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    buffer: Buffer;
  }): UploadSession {
    return {
      uploadId: randomUUID(),
      ...metadata
    };
  }

  buildResult(session: UploadSession): UploadJobResult {
    return {
      uploadId: session.uploadId,
      accepted: true,
      fileName: session.fileName,
      sizeBytes: session.sizeBytes
    };
  }
}
