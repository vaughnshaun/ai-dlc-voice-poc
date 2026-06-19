import { randomUUID } from "node:crypto";
import type { TranscriptionJobResult } from "@voice-metrics/contracts";
import type { SttProviderClient } from "../../lib/providers/stt-provider-client.js";
import type { UploadSession } from "./entities.js";

export class TranscriptionService {
  constructor(private provider: SttProviderClient) {}

  async transcribe(session: UploadSession): Promise<TranscriptionJobResult> {
    const response = await this.provider.transcribe(
      session.fileName,
      session.mimeType,
      session.buffer
    );

    return {
      transcriptId: randomUUID(),
      transcriptText: response.transcriptText,
      confidence: response.confidence,
      warning: response.confidence < 0.75 ? "Confidence is low. Review the transcript before analysis." : undefined,
      lines: response.lines
    };
  }
}
