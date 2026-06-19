import { z } from "zod";

export const jobStatusSchema = z.enum([
  "queued",
  "running",
  "succeeded",
  "failed"
]);

export const apiErrorBodySchema = z.object({
  status: z.number().int().min(400).max(599),
  code: z.string().min(1),
  message: z.string().min(1),
  requestId: z.string().min(1),
  retryable: z.boolean(),
  details: z.record(z.string(), z.unknown()).optional()
});

export const requestIdContextSchema = z.object({
  requestId: z.string().min(1)
});

export type JobStatus = z.infer<typeof jobStatusSchema>;
export type ApiErrorBody = z.infer<typeof apiErrorBodySchema>;
export type RequestIdContext = z.infer<typeof requestIdContextSchema>;
