import { randomUUID } from "node:crypto";
import type { AnalysisJobResult } from "@voice-metrics/contracts";
import type { AnalysisProviderClient } from "../../lib/providers/analysis-provider-client.js";
import type { TranscriptSnapshot } from "./entities.js";

export class AnalysisService {
  constructor(private provider: AnalysisProviderClient) {}

  async analyzeTranscript(
    transcript: TranscriptSnapshot,
    questions: string[]
  ): Promise<AnalysisJobResult> {
    const analysis = await this.provider.analyzeTranscript(
      transcript.transcriptText,
      questions
    );

    return {
      analysisId: randomUUID(),
      summary: analysis.summary,
      answers: analysis.answers,
      metrics: analysis.metrics,
      exportText: [
        "Voice Metrics Analysis Export",
        "",
        `Summary: ${analysis.summary}`,
        "",
        "Answers:",
        ...analysis.answers.map((item) => `- ${item.question}: ${item.answer}`),
        "",
        "Metrics:",
        ...analysis.metrics.map((metric) => `- ${metric.name}: ${metric.value} (${metric.description})`)
      ].join("\n")
    };
  }
}
