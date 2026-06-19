import { z } from "zod";
import { jobStatusSchema } from "../shared/types.js";

export const transcriptLineSchema = z.object({
  speaker: z.string().min(1),
  text: z.string().min(1),
  confidence: z.number().min(0).max(1)
});

export const analysisMetricSchema = z.object({
  name: z.string().min(1),
  value: z.number(),
  description: z.string().min(1)
});

export const uploadJobCreateRequestSchema = z.object({
  fileName: z.string().min(1),
  mimeType: z.string().min(1),
  sizeBytes: z.number().int().positive()
});

export const uploadJobResultSchema = z.object({
  uploadId: z.string().uuid(),
  accepted: z.boolean(),
  fileName: z.string().min(1),
  sizeBytes: z.number().int().positive()
});

export const uploadJobStatusResponseSchema = z.object({
  jobId: z.string().uuid(),
  status: jobStatusSchema,
  result: uploadJobResultSchema.optional(),
  error: z.string().optional()
});

export const transcriptionJobCreateRequestSchema = z.object({
  uploadId: z.string().uuid()
});

export const transcriptionJobResultSchema = z.object({
  transcriptId: z.string().uuid(),
  transcriptText: z.string().min(1),
  confidence: z.number().min(0).max(1),
  warning: z.string().optional(),
  lines: z.array(transcriptLineSchema).min(1)
});

export const transcriptionJobStatusResponseSchema = z.object({
  jobId: z.string().uuid(),
  status: jobStatusSchema,
  result: transcriptionJobResultSchema.optional(),
  error: z.string().optional()
});
// TODO: Shaun fix limit
export const analysisJobCreateRequestSchema = z.object({
  transcriptId: z.string().uuid(),
  questions: z.array(z.string().min(5).max(200)).min(1).max(5)
});

export const analysisJobResultSchema = z.object({
  analysisId: z.string().uuid(),
  summary: z.string().min(1),
  answers: z.array(
    z.object({
      question: z.string().min(1),
      answer: z.string().min(1)
    })
  ),
  metrics: z.array(analysisMetricSchema),
  exportText: z.string().min(1)
});

export const analysisJobStatusResponseSchema = z.object({
  jobId: z.string().uuid(),
  status: jobStatusSchema,
  result: analysisJobResultSchema.optional(),
  error: z.string().optional()
});

export type TranscriptLine = z.infer<typeof transcriptLineSchema>;
export type AnalysisMetric = z.infer<typeof analysisMetricSchema>;
export type UploadJobCreateRequest = z.infer<typeof uploadJobCreateRequestSchema>;
export type UploadJobResult = z.infer<typeof uploadJobResultSchema>;
export type UploadJobStatusResponse = z.infer<typeof uploadJobStatusResponseSchema>;
export type TranscriptionJobCreateRequest = z.infer<typeof transcriptionJobCreateRequestSchema>;
export type TranscriptionJobResult = z.infer<typeof transcriptionJobResultSchema>;
export type TranscriptionJobStatusResponse = z.infer<typeof transcriptionJobStatusResponseSchema>;
export type AnalysisJobCreateRequest = z.infer<typeof analysisJobCreateRequestSchema>;
export type AnalysisJobResult = z.infer<typeof analysisJobResultSchema>;
export type AnalysisJobStatusResponse = z.infer<typeof analysisJobStatusResponseSchema>;
