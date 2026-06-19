import OpenAI from "openai";
import type {
  AudioFormat,
  ConversationLength,
  FidelityNote,
  Mood,
  ScriptLine,
  ToneMoodMarker,
  Tone
} from "@voice-metrics/contracts";
import { moodSchema, toneSchema } from "@voice-metrics/contracts";
import "../config/load-env.js";
import { ApiError, errorCodes } from "../policies/errors.js";
import { retryOnce } from "../policies/retry-policy.js";
import { withTimeout } from "../policies/timeout-policy.js";
import {
  getEffectiveMarkerForLine,
  normalizeMarkers,
  parseConversationScript
} from "../../features/generation/script-format.js";

type ScriptPreviewResponse = {
  lines: ScriptLine[];
  tone: Tone;
  mood: Mood;
  toneDescription: string;
  moodDescription: string;
  markers?: ToneMoodMarker[];
  estimatedTokens: number;
  estimatedCostUsd: string;
};

type AudioResponse = {
  audioUrl: string;
  durationSeconds: number;
  sizeBytes: number;
  generationCostEstimate: string;
  fileName: string;
  fidelityNotes?: FidelityNote[];
};

type AudioSegmentPlan = {
  speaker: ScriptLine["speaker"];
  voice: string;
  input: string;
  instructions: string;
};

const PCM_SAMPLE_RATE = 24000;
const PCM_CHANNELS = 1;
const PCM_BITS_PER_SAMPLE = 16;
const PCM_BYTES_PER_SAMPLE = (PCM_CHANNELS * PCM_BITS_PER_SAMPLE) / 8;
const INTER_TURN_SILENCE_MS = 160;

export interface GenerationProviderClient {
  generateScriptPreview(
    prompt: string,
    conversationLength: ConversationLength
  ): Promise<ScriptPreviewResponse>;
  generateAudio(
    script: string,
    markers: ToneMoodMarker[],
    format: AudioFormat
  ): Promise<AudioResponse>;
}

const moodSynonyms: Record<string, Mood> = {
  relieved: "positive",
  happy: "positive",
  optimistic: "positive",
  appreciative: "positive",
  pleased: "positive",
  calm: "neutral",
  informative: "neutral",
  matter_of_fact: "neutral",
  "matter-of-fact": "neutral",
  frustrated: "negative",
  upset: "negative",
  disappointed: "negative",
  angry: "negative",
  anxious: "urgent",
  stressed: "urgent",
  escalated: "urgent",
  panicked: "urgent"
};

const toneSynonyms: Record<string, Tone> = {
  formal: "professional",
  helpful: "professional",
  friendly: "casual",
  conversational: "casual",
  annoyed: "frustrated",
  empathetic: "sympathetic",
  compassionate: "sympathetic"
};

function getOpenAiClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    throw new ApiError(
      503,
      errorCodes.providerUnavailable,
      "OPENAI_API_KEY is required for runtime provider calls",
      { retryable: false }
    );
  }
  return new OpenAI({ apiKey });
}

function isTransient(error: unknown): boolean {
  return error instanceof ApiError ? error.retryable : true;
}

function normalizeEnumValue<T extends string>(
  value: string,
  schema: { safeParse: (candidate: string) => { success: boolean; data?: T } },
  synonyms: Record<string, T>,
  fallback: T
): T {
  const normalized = value.trim().toLowerCase().replace(/\s+/g, "_");
  const directMatch = schema.safeParse(normalized);
  if (directMatch.success && directMatch.data) {
    return directMatch.data;
  }

  return synonyms[normalized] ?? fallback;
}

export function normalizeGeneratedStyleMetadata(preview: ScriptPreviewResponse): ScriptPreviewResponse {
  const normalized = {
    ...preview,
    tone: normalizeEnumValue(preview.tone, toneSchema, toneSynonyms, "professional"),
    mood: normalizeEnumValue(preview.mood, moodSchema, moodSynonyms, "neutral")
  };

  return {
    ...normalized,
    markers: normalizeMarkers(normalized.lines, normalized.markers, {
      tone: normalized.tone,
      mood: normalized.mood
    }).map((marker) => ({
      ...marker,
      tone: normalizeEnumValue(marker.tone, toneSchema, toneSynonyms, normalized.tone),
      mood: normalizeEnumValue(marker.mood, moodSchema, moodSynonyms, normalized.mood)
    }))
  };
}

export function resolveSpeakerVoices(
  env: Record<string, string | undefined> = process.env
): Record<ScriptLine["speaker"], string> {
  const primary = env.VOICE_PRIMARY?.trim() || "alloy";
  const requestedSecondary = env.VOICE_SECONDARY?.trim() || "verse";
  const secondary = requestedSecondary === primary ? (primary === "alloy" ? "verse" : "alloy") : requestedSecondary;

  return {
    "Speaker A": primary,
    "Speaker B": secondary
  };
}

export function createMultiSpeakerAudioPlan(
  script: string,
  markers: ToneMoodMarker[],
  env: Record<string, string | undefined> = process.env
): {
  outputFormat: "wav";
  segments: AudioSegmentPlan[];
  fidelityNotes: FidelityNote[];
} {
  const lines = parseConversationScript(script);
  const speakerVoices = resolveSpeakerVoices(env);
  const fidelityNotes: FidelityNote[] = [];
  const speakerTransitionCounts = new Map<ScriptLine["speaker"], number>();
  const firstSpeakerLine = new Map<ScriptLine["speaker"], number>();

  lines.forEach((line, index) => {
    if (!firstSpeakerLine.has(line.speaker)) {
      firstSpeakerLine.set(line.speaker, index);
    }
  });

  for (const marker of markers) {
    speakerTransitionCounts.set(
      marker.speaker,
      (speakerTransitionCounts.get(marker.speaker) ?? 0) + 1
    );
  }

  for (const marker of markers) {
    if (marker.startReferenceValue !== firstSpeakerLine.get(marker.speaker)) {
      fidelityNotes.push({
        code: "marker-approximation",
        markerId: marker.markerId,
        message: `Speaker transition marker "${marker.reviewLabel ?? marker.markerId}" is applied via text instructions and may be approximated by the TTS provider.`
      });
    }
  }

  for (const [speaker, count] of speakerTransitionCounts.entries()) {
    if (count > 1) {
      fidelityNotes.push({
        code: "speaker-transition-approximation",
        message: `${speaker} uses ${count} tone or mood states in this script. The provider will approximate those transitions segment by segment.`
      });
    }
  }

  return {
    outputFormat: "wav",
    fidelityNotes,
    segments: lines.map((line, index) => {
      const effectiveMarker = getEffectiveMarkerForLine(index, line.speaker, markers);

      return {
        speaker: line.speaker,
        voice: speakerVoices[line.speaker],
        input: line.text,
        instructions: [
          `You are ${line.speaker} in a natural two-person conversation.`,
          `Current tone: ${effectiveMarker.tone}.`,
          `Current mood: ${effectiveMarker.mood}.`,
          effectiveMarker.reviewLabel
            ? `Transition note: ${effectiveMarker.reviewLabel}.`
            : "Follow the requested transition naturally.",
          "Speak only the dialogue text you are given.",
          "Do not read speaker labels, bullets, stage directions, or narration aloud.",
          index === 0 ? "Open the conversation naturally." : "Continue the conversation naturally."
        ].join(" ")
      };
    })
  };
}

export function wrapPcmAsWav(pcmAudio: Buffer): Buffer {
  const header = Buffer.alloc(44);
  const byteRate = PCM_SAMPLE_RATE * PCM_BYTES_PER_SAMPLE;
  const blockAlign = PCM_BYTES_PER_SAMPLE;

  header.write("RIFF", 0, "ascii");
  header.writeUInt32LE(36 + pcmAudio.length, 4);
  header.write("WAVE", 8, "ascii");
  header.write("fmt ", 12, "ascii");
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(PCM_CHANNELS, 22);
  header.writeUInt32LE(PCM_SAMPLE_RATE, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(PCM_BITS_PER_SAMPLE, 34);
  header.write("data", 36, "ascii");
  header.writeUInt32LE(pcmAudio.length, 40);

  return Buffer.concat([header, pcmAudio]);
}

function createSilencePcm(durationMs: number): Buffer {
  const totalSamples = Math.round((PCM_SAMPLE_RATE * durationMs) / 1000);
  return Buffer.alloc(totalSamples * PCM_BYTES_PER_SAMPLE);
}

export const openAiGenerationProvider: GenerationProviderClient = {
  async generateScriptPreview(prompt, conversationLength) {
    return retryOnce(async () => {
      const client = getOpenAiClient();
      const response = await withTimeout(
        client.chat.completions.create({
          model: process.env.GENERATION_MODEL ?? "gpt-4o-mini",
          response_format: { type: "json_object" },
          messages: [
            {
              role: "system",
              content:
                "You generate natural two-person conversations for voice synthesis. Return strict JSON with keys lines, tone, mood, toneDescription, moodDescription, markers. lines must contain speaker and text. markers must contain speaker, startReferenceType, startReferenceValue, tone, mood, optional reviewLabel, and createdFrom. Use only Speaker A and Speaker B. startReferenceType must always be line-index. Include a baseline marker for each speaker at that speaker's first line, then add more markers whenever the tone or mood changes for that speaker. Make the exchange feel like live dialogue with direct responses, questions, clarifications, and reactions. Do not include narration, scene-setting, bullet points, or stage directions. Alternate speakers turn by turn."
            },
            {
              role: "user",
              content: `Prompt: ${prompt}\nConversation length: ${conversationLength}`
            }
          ]
        }),
        Number(process.env.GENERATION_TIMEOUT_MS ?? 30000),
        "Script generation timed out"
      );

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new ApiError(
          503,
          errorCodes.generationError,
          "Provider returned an empty script response",
          { retryable: true }
        );
      }

      const parsed = normalizeGeneratedStyleMetadata(JSON.parse(content) as ScriptPreviewResponse);
      return {
        ...parsed,
        estimatedTokens: response.usage?.total_tokens ?? parsed.estimatedTokens ?? 0,
        estimatedCostUsd:
          parsed.estimatedCostUsd ??
          `$${(((response.usage?.total_tokens ?? 0) / 1000) * 0.0006).toFixed(4)}`
      };
    }, isTransient);
  },
  async generateAudio(script, markers, format) {
    return retryOnce(async () => {
      const client = getOpenAiClient();
      const outputFormat: "wav" = "wav";
      const plan = createMultiSpeakerAudioPlan(script, markers);
      const pcmSegments: Buffer[] = [];

      for (const segment of plan.segments) {
        const response = await withTimeout(
          client.audio.speech.create({
            model: process.env.TTS_MODEL ?? "gpt-4o-mini-tts",
            voice: segment.voice,
            response_format: "pcm",
            input: segment.input,
            instructions: segment.instructions
          }),
          Number(process.env.TTS_TIMEOUT_MS ?? 120000),
          "Audio generation timed out",
          errorCodes.audioGenerationError
        );

        const arrayBuffer = await response.arrayBuffer();
        pcmSegments.push(Buffer.from(arrayBuffer));
      }

      const silence = createSilencePcm(INTER_TURN_SILENCE_MS);
      const stitchedPcm = Buffer.concat(
        pcmSegments.flatMap((segment, index) =>
          index === pcmSegments.length - 1 ? [segment] : [segment, silence]
        )
      );
      const wavBuffer = wrapPcmAsWav(stitchedPcm);
      const sizeBytes = wavBuffer.byteLength;
      const base64 = wavBuffer.toString("base64");
      const durationSeconds = Number(
        (stitchedPcm.byteLength / (PCM_SAMPLE_RATE * PCM_BYTES_PER_SAMPLE)).toFixed(2)
      );

      return {
        audioUrl: `data:audio/${outputFormat};base64,${base64}`,
        durationSeconds: Math.max(durationSeconds, 1),
        sizeBytes,
        generationCostEstimate: `$${(sizeBytes / 1000000 * 0.06).toFixed(4)}`,
        fileName: `voice-metrics-${Date.now()}.${outputFormat}`,
        fidelityNotes: plan.fidelityNotes.length > 0 ? plan.fidelityNotes : undefined
      };
    }, isTransient);
  }
};
