import { randomUUID } from "node:crypto";
import type { AudioJobResult } from "@voice-metrics/contracts";
import type { GenerationProviderClient } from "../../lib/providers/provider-client.js";
import type { ApprovedGenerationInput } from "./entities.js";

export class AudioService {
  constructor(private provider: GenerationProviderClient) {}

  async createAudio(input: ApprovedGenerationInput): Promise<AudioJobResult> {
    const response = await this.provider.generateAudio(
      input.script,
      input.markers,
      input.audioFormat
    );

    return {
      audioId: randomUUID(),
      audioUrl: response.audioUrl,
      durationSeconds: response.durationSeconds,
      sizeBytes: response.sizeBytes,
      generationCostEstimate: response.generationCostEstimate,
      fileName: response.fileName,
      fidelityNotes: response.fidelityNotes
    };
  }
}
