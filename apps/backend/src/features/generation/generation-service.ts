import { randomUUID } from "node:crypto";
import type {
  PromptRequest,
  ScriptPreview
} from "@voice-metrics/contracts";
import type { GenerationProviderClient } from "../../lib/providers/provider-client.js";
import {
  deriveRevisionId,
  normalizeMarkers,
  normalizePreviewLines,
  serializeConversationScript
} from "./script-format.js";

export class GenerationService {
  constructor(private provider: GenerationProviderClient) {}

  async createPreview(request: PromptRequest): Promise<ScriptPreview> {
    const preview = await this.provider.generateScriptPreview(
      request.prompt,
      request.conversationLength
    );

    const lines = normalizePreviewLines(preview.lines);
    const script = serializeConversationScript(lines);
    const markers = normalizeMarkers(lines, preview.markers, {
      tone: preview.tone,
      mood: preview.mood
    });

    return {
      scriptId: randomUUID(),
      revisionId: deriveRevisionId(script),
      script,
      lines,
      tone: preview.tone,
      mood: preview.mood,
      toneDescription: preview.toneDescription,
      moodDescription: preview.moodDescription,
      markers,
      estimatedTokens: preview.estimatedTokens,
      estimatedCostUsd: preview.estimatedCostUsd
    };
  }
}
