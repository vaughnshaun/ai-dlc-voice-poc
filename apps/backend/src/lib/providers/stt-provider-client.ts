import OpenAI from "openai";
import type { TranscriptLine } from "@voice-metrics/contracts";
import "../config/load-env.js";
import { ApiError, errorCodes } from "../policies/errors.js";
import { retryOnce } from "../policies/retry-policy.js";
import { withTimeout } from "../policies/timeout-policy.js";

export interface SttProviderClient {
  transcribe(
    fileName: string,
    mimeType: string,
    buffer: Buffer
  ): Promise<{
    transcriptText: string;
    confidence: number;
    lines: TranscriptLine[];
  }>;
}

function getClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    throw new ApiError(
      503,
      errorCodes.providerUnavailable,
      "OPENAI_API_KEY is required for transcription requests",
      { retryable: false }
    );
  }
  return new OpenAI({ apiKey });
}

export const openAiSttProvider: SttProviderClient = {
  async transcribe(fileName, mimeType, buffer) {
    return retryOnce(async () => {
      const client = getClient();
      const file = new File([new Uint8Array(buffer)], fileName, { type: mimeType });
      const response = await withTimeout(
        client.audio.transcriptions.create({
          file,
          model: "gpt-4o-mini-transcribe",
          response_format: "json"
        }),
        Number(process.env.WHISPER_TIMEOUT_MS ?? 300000),
        "Transcription timed out",
        errorCodes.transcriptionError
      );

      const transcriptText = response.text;
      const lines = transcriptText
        .split(/\n+/)
        .filter(Boolean)
        .map((line, index) => ({
          speaker: index % 2 === 0 ? "Speaker A" : "Speaker B",
          text: line,
          confidence: 0.9
        }));

      return {
        transcriptText,
        confidence: 0.9,
        lines
      };
    }, () => true);
  }
};
