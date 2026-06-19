import { z } from "zod";
import { jobStatusSchema } from "../shared/types.js";

export const toneSchema = z.enum([
  "professional",
  "casual",
  "frustrated",
  "sympathetic"
]);

export const moodSchema = z.enum([
  "positive",
  "neutral",
  "negative",
  "urgent"
]);

export const conversationLengthSchema = z.enum([
  "short",
  "medium",
  "long"
]);

export const audioFormatSchema = z.enum([
  "mp3",
  "wav"
]);

export const transcriptSpeakerSchema = z.enum([
  "Speaker A",
  "Speaker B"
]);

export const markerSourceSchema = z.enum([
  "generated",
  "user-adjusted"
]);

export const markerStartReferenceTypeSchema = z.literal("line-index");

export const toneMoodMarkerSchema = z.object({
  markerId: z.string().min(1),
  speaker: transcriptSpeakerSchema,
  startReferenceType: markerStartReferenceTypeSchema,
  startReferenceValue: z.number().int().min(0),
  tone: toneSchema,
  mood: moodSchema,
  reviewLabel: z.string().min(1).max(120).optional(),
  createdFrom: markerSourceSchema
});

export const fidelityNoteSchema = z.object({
  code: z.enum([
    "marker-approximation",
    "speaker-transition-approximation"
  ]),
  message: z.string().min(1),
  markerId: z.string().min(1).optional()
});

export const scriptLineSchema = z.object({
  speaker: transcriptSpeakerSchema,
  text: z.string().min(1).max(500)
});

export const promptRequestSchema = z.object({
  prompt: z.string().min(10).max(1000),
  conversationLength: conversationLengthSchema.default("medium")
});

export const scriptPreviewSchema = z.object({
  scriptId: z.string().uuid(),
  revisionId: z.string().min(1),
  script: z.string().min(1),
  lines: z.array(scriptLineSchema).min(6).max(40),
  tone: toneSchema,
  mood: moodSchema,
  toneDescription: z.string().min(1),
  moodDescription: z.string().min(1),
  markers: z.array(toneMoodMarkerSchema).min(2),
  estimatedTokens: z.number().int().nonnegative(),
  estimatedCostUsd: z.string().min(1)
});

export const scriptJobCreateRequestSchema = promptRequestSchema;

export const scriptJobCreateResponseSchema = z.object({
  jobId: z.string().uuid(),
  status: jobStatusSchema
});

export const scriptJobStatusResponseSchema = z.object({
  jobId: z.string().uuid(),
  status: jobStatusSchema,
  result: scriptPreviewSchema.optional(),
  error: z.string().optional()
});

export const audioJobCreateRequestSchema = z.object({
  scriptId: z.string().uuid(),
  revisionId: z.string().min(1),
  script: z.string().min(1).max(5000),
  audioFormat: audioFormatSchema.default("mp3")
});

export const audioJobResultSchema = z.object({
  audioId: z.string().uuid(),
  audioUrl: z.string().min(1),
  durationSeconds: z.number().positive(),
  sizeBytes: z.number().int().positive(),
  generationCostEstimate: z.string().min(1),
  fileName: z.string().min(1),
  fidelityNotes: z.array(fidelityNoteSchema).optional()
});

export const audioJobCreateResponseSchema = z.object({
  jobId: z.string().uuid(),
  status: jobStatusSchema
});

export const audioJobStatusResponseSchema = z.object({
  jobId: z.string().uuid(),
  status: jobStatusSchema,
  result: audioJobResultSchema.optional(),
  error: z.string().optional()
});

export type Tone = z.infer<typeof toneSchema>;
export type Mood = z.infer<typeof moodSchema>;
export type ConversationLength = z.infer<typeof conversationLengthSchema>;
export type AudioFormat = z.infer<typeof audioFormatSchema>;
export type ScriptLine = z.infer<typeof scriptLineSchema>;
export type MarkerSource = z.infer<typeof markerSourceSchema>;
export type MarkerStartReferenceType = z.infer<typeof markerStartReferenceTypeSchema>;
export type ToneMoodMarker = z.infer<typeof toneMoodMarkerSchema>;
export type FidelityNote = z.infer<typeof fidelityNoteSchema>;
export type PromptRequest = z.infer<typeof promptRequestSchema>;
export type ScriptPreview = z.infer<typeof scriptPreviewSchema>;
export type ScriptJobCreateRequest = z.infer<typeof scriptJobCreateRequestSchema>;
export type ScriptJobCreateResponse = z.infer<typeof scriptJobCreateResponseSchema>;
export type ScriptJobStatusResponse = z.infer<typeof scriptJobStatusResponseSchema>;
export type AudioJobCreateRequest = z.infer<typeof audioJobCreateRequestSchema>;
export type AudioJobCreateResponse = z.infer<typeof audioJobCreateResponseSchema>;
export type AudioJobStatusResponse = z.infer<typeof audioJobStatusResponseSchema>;
export type AudioJobResult = z.infer<typeof audioJobResultSchema>;
