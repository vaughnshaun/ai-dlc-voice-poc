import OpenAI from "openai";
import type { AnalysisMetric } from "@voice-metrics/contracts";
import "../config/load-env.js";
import { ApiError, errorCodes } from "../policies/errors.js";
import { retryOnce } from "../policies/retry-policy.js";
import { withTimeout } from "../policies/timeout-policy.js";

export interface AnalysisProviderClient {
  analyzeTranscript(
    transcriptText: string,
    questions: string[]
  ): Promise<{
    summary: string;
    answers: Array<{ question: string; answer: string }>;
    metrics: AnalysisMetric[];
  }>;
}

function getClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    throw new ApiError(
      503,
      errorCodes.providerUnavailable,
      "OPENAI_API_KEY is required for transcript analysis requests",
      { retryable: false }
    );
  }
  return new OpenAI({ apiKey });
}

export const openAiAnalysisProvider: AnalysisProviderClient = {
  async analyzeTranscript(transcriptText, questions) {
    return retryOnce(async () => {
      const client = getClient();
      const response = await withTimeout(
        client.chat.completions.create({
          model: process.env.ANALYSIS_MODEL ?? "gpt-4o",
          response_format: { type: "json_object" },
          messages: [
            {
              role: "system",
              content:
                "You analyze conversation transcripts. Return strict JSON with keys summary, answers, metrics. answers must be an array of {question, answer}. metrics must be an array of {name, value, description}."
            },
            {
              role: "user",
              content: `Transcript:\n${transcriptText}\nQuestions:\n${questions
                .map((question, index) => `${index + 1}. ${question}`)
                .join("\n")}`
            }
          ]
        }),
        Number(process.env.ANALYSIS_TIMEOUT_MS ?? 120000),
        "Transcript analysis timed out",
        errorCodes.analysisError
      );

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new ApiError(503, errorCodes.analysisError, "Analysis provider returned an empty response", {
          retryable: true
        });
      }

      return JSON.parse(content) as {
        summary: string;
        answers: Array<{ question: string; answer: string }>;
        metrics: AnalysisMetric[];
      };
    }, () => true);
  }
};
