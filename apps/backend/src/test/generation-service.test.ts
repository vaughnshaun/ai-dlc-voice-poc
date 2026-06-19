import { createScriptRevisionId } from "@voice-metrics/contracts";
import { describe, expect, it } from "vitest";
import { GenerationService } from "../features/generation/generation-service.js";

describe("GenerationService", () => {
  it("creates a normalized preview", async () => {
    const service = new GenerationService({
      generateScriptPreview: async () => ({
        lines: [
          { speaker: "Speaker A", text: " Hello " },
          { speaker: "Speaker B", text: "Hi" },
          { speaker: "Speaker A", text: "Need help" },
          { speaker: "Speaker B", text: "Sure" },
          { speaker: "Speaker A", text: "Thanks" },
          { speaker: "Speaker B", text: "Bye" }
        ],
        tone: "professional",
        mood: "positive",
        toneDescription: "Clear and calm.",
        moodDescription: "Optimistic.",
        markers: [
          {
            markerId: "speaker-a-start",
            speaker: "Speaker A",
            startReferenceType: "line-index",
            startReferenceValue: 0,
            tone: "professional",
            mood: "positive",
            reviewLabel: "Customer opens calm",
            createdFrom: "generated"
          },
          {
            markerId: "speaker-b-start",
            speaker: "Speaker B",
            startReferenceType: "line-index",
            startReferenceValue: 1,
            tone: "professional",
            mood: "positive",
            reviewLabel: "Agent responds warmly",
            createdFrom: "generated"
          }
        ],
        estimatedTokens: 123,
        estimatedCostUsd: "$0.0010"
      }),
      generateAudio: async () => {
        throw new Error("not used");
      }
    });

    const preview = await service.createPreview({
      prompt: "Create a support call between a customer and an agent.",
      conversationLength: "medium"
    });

    expect(preview.script).toContain("Speaker A: Hello");
    expect(preview.lines).toHaveLength(6);
    expect(preview.revisionId).toBe(createScriptRevisionId(preview.script));
    expect(preview.markers).toHaveLength(2);
  });

  it("rejects non-conversational previews that do not alternate speakers", async () => {
    const service = new GenerationService({
      generateScriptPreview: async () => ({
        lines: [
          { speaker: "Speaker A", text: "Hello" },
          { speaker: "Speaker A", text: "Still me talking" },
          { speaker: "Speaker B", text: "Hi" },
          { speaker: "Speaker A", text: "Need help" },
          { speaker: "Speaker B", text: "Sure" },
          { speaker: "Speaker A", text: "Thanks" }
        ],
        tone: "professional",
        mood: "positive",
        toneDescription: "Clear and calm.",
        moodDescription: "Optimistic.",
        markers: [
          {
            markerId: "speaker-a-start",
            speaker: "Speaker A",
            startReferenceType: "line-index",
            startReferenceValue: 0,
            tone: "professional",
            mood: "positive",
            createdFrom: "generated"
          },
          {
            markerId: "speaker-b-start",
            speaker: "Speaker B",
            startReferenceType: "line-index",
            startReferenceValue: 2,
            tone: "professional",
            mood: "positive",
            createdFrom: "generated"
          }
        ],
        estimatedTokens: 123,
        estimatedCostUsd: "$0.0010"
      }),
      generateAudio: async () => {
        throw new Error("not used");
      }
    });

    await expect(
      service.createPreview({
        prompt: "Create a support call between a customer and an agent.",
        conversationLength: "medium"
      })
    ).rejects.toThrow(/alternate/i);
  });

  it("adds baseline markers when the provider omits them", async () => {
    const service = new GenerationService({
      generateScriptPreview: async () => ({
        lines: [
          { speaker: "Speaker A", text: "Hello" },
          { speaker: "Speaker B", text: "Hi" },
          { speaker: "Speaker A", text: "Need help" },
          { speaker: "Speaker B", text: "Sure" },
          { speaker: "Speaker A", text: "Thanks" },
          { speaker: "Speaker B", text: "Bye" }
        ],
        tone: "casual",
        mood: "neutral",
        toneDescription: "Relaxed.",
        moodDescription: "Steady.",
        estimatedTokens: 88,
        estimatedCostUsd: "$0.0008"
      }),
      generateAudio: async () => {
        throw new Error("not used");
      }
    });

    const preview = await service.createPreview({
      prompt: "Create a support call between a customer and an agent.",
      conversationLength: "medium"
    });

    expect(preview.markers).toEqual([
      expect.objectContaining({
        speaker: "Speaker A",
        startReferenceValue: 0,
        tone: "casual",
        mood: "neutral"
      }),
      expect.objectContaining({
        speaker: "Speaker B",
        startReferenceValue: 1,
        tone: "casual",
        mood: "neutral"
      })
    ]);
  });
});
