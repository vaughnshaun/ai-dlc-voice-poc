import { describe, expect, it } from "vitest";
import { AnalysisService } from "../features/analysis/analysis-service.js";

describe("AnalysisService", () => {
  it("builds export-friendly results", async () => {
    const service = new AnalysisService({
      analyzeTranscript: async () => ({
        summary: "Helpful call.",
        answers: [{ question: "What happened?", answer: "An agent helped." }],
        metrics: [{ name: "empathy", value: 0.9, description: "High empathy" }]
      })
    });

    const result = await service.analyzeTranscript(
      {
        transcriptId: "id",
        transcriptText: "Speaker A: Hi",
        confidence: 0.9,
        lines: [{ speaker: "Speaker A", text: "Hi", confidence: 0.9 }]
      },
      ["What happened?"]
    );

    expect(result.exportText).toContain("Helpful call.");
  });
});
