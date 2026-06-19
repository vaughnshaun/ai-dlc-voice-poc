import { describe, expect, it } from "vitest";
import {
  createMultiSpeakerAudioPlan,
  normalizeGeneratedStyleMetadata,
  resolveSpeakerVoices,
  wrapPcmAsWav
} from "../lib/providers/provider-client.js";

describe("normalizeGeneratedStyleMetadata", () => {
  it("maps unsupported provider mood values into the shared enum", () => {
    const normalized = normalizeGeneratedStyleMetadata({
      lines: [
        { speaker: "Speaker A", text: "I finally got the refund." },
        { speaker: "Speaker B", text: "Glad we could sort it out." },
        { speaker: "Speaker A", text: "That helps a lot." },
        { speaker: "Speaker B", text: "Anything else today?" },
        { speaker: "Speaker A", text: "No, that covers it." },
        { speaker: "Speaker B", text: "Have a great day." }
      ],
      tone: "empathetic" as never,
      mood: "relieved" as never,
      toneDescription: "Warm and reassuring.",
      moodDescription: "The caller sounds relieved after the issue is fixed.",
      markers: [
        {
          markerId: "a-start",
          speaker: "Speaker A",
          startReferenceType: "line-index",
          startReferenceValue: 0,
          tone: "empathetic" as never,
          mood: "relieved" as never,
          createdFrom: "generated"
        }
      ],
      estimatedTokens: 90,
      estimatedCostUsd: "$0.0010"
    });

    expect(normalized.tone).toBe("sympathetic");
    expect(normalized.mood).toBe("positive");
    expect(normalized.markers?.[0]).toEqual(
      expect.objectContaining({
        tone: "sympathetic",
        mood: "positive"
      })
    );
  });

  it("falls back to safe defaults when the provider returns unknown style labels", () => {
    const normalized = normalizeGeneratedStyleMetadata({
      lines: [
        { speaker: "Speaker A", text: "Can you check this?" },
        { speaker: "Speaker B", text: "Sure." },
        { speaker: "Speaker A", text: "Thanks." },
        { speaker: "Speaker B", text: "One moment." },
        { speaker: "Speaker A", text: "Okay." },
        { speaker: "Speaker B", text: "Done." }
      ],
      tone: "ceremonial" as never,
      mood: "cosmic" as never,
      toneDescription: "Unexpected style label.",
      moodDescription: "Unexpected mood label.",
      markers: [],
      estimatedTokens: 42,
      estimatedCostUsd: "$0.0003"
    });

    expect(normalized.tone).toBe("professional");
    expect(normalized.mood).toBe("neutral");
  });

  it("creates a multi-speaker audio plan that strips labels from spoken input", () => {
    const plan = createMultiSpeakerAudioPlan(
      "Speaker A: Thanks for calling.\nSpeaker B: Happy to help.",
      [
        {
          markerId: "a-start",
          speaker: "Speaker A",
          startReferenceType: "line-index",
          startReferenceValue: 0,
          tone: "sympathetic",
          mood: "positive",
          createdFrom: "generated"
        },
        {
          markerId: "b-start",
          speaker: "Speaker B",
          startReferenceType: "line-index",
          startReferenceValue: 1,
          tone: "professional",
          mood: "neutral",
          createdFrom: "generated"
        }
      ],
      {
        VOICE_PRIMARY: "alloy",
        VOICE_SECONDARY: "verse"
      }
    );

    expect(plan.outputFormat).toBe("wav");
    expect(plan.fidelityNotes).toEqual([]);
    expect(plan.segments).toEqual([
      expect.objectContaining({
        speaker: "Speaker A",
        voice: "alloy",
        input: "Thanks for calling.",
        instructions: expect.stringContaining("Current tone: sympathetic.")
      }),
      expect.objectContaining({
        speaker: "Speaker B",
        voice: "verse",
        input: "Happy to help.",
        instructions: expect.stringContaining("Current mood: neutral.")
      })
    ]);
  });

  it("adds fidelity notes when later speaker transitions are approximated", () => {
    const plan = createMultiSpeakerAudioPlan(
      "Speaker A: Opening.\nSpeaker B: Reply.\nSpeaker A: Escalation.\nSpeaker B: Wrap up.",
      [
        {
          markerId: "a-start",
          speaker: "Speaker A",
          startReferenceType: "line-index",
          startReferenceValue: 0,
          tone: "professional",
          mood: "neutral",
          createdFrom: "generated"
        },
        {
          markerId: "b-start",
          speaker: "Speaker B",
          startReferenceType: "line-index",
          startReferenceValue: 1,
          tone: "professional",
          mood: "neutral",
          createdFrom: "generated"
        },
        {
          markerId: "a-shift",
          speaker: "Speaker A",
          startReferenceType: "line-index",
          startReferenceValue: 2,
          tone: "frustrated",
          mood: "urgent",
          reviewLabel: "Escalates quickly",
          createdFrom: "generated"
        }
      ]
    );

    expect(plan.fidelityNotes).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ code: "marker-approximation", markerId: "a-shift" }),
        expect.objectContaining({ code: "speaker-transition-approximation" })
      ])
    );
  });

  it("forces distinct speaker voices even when the environment config duplicates them", () => {
    expect(
      resolveSpeakerVoices({
        VOICE_PRIMARY: "alloy",
        VOICE_SECONDARY: "alloy"
      })
    ).toEqual({
      "Speaker A": "alloy",
      "Speaker B": "verse"
    });
  });

  it("wraps raw pcm data in a wav container", () => {
    const wav = wrapPcmAsWav(Buffer.alloc(480));

    expect(wav.subarray(0, 4).toString("ascii")).toBe("RIFF");
    expect(wav.subarray(8, 12).toString("ascii")).toBe("WAVE");
    expect(wav.length).toBe(524);
  });
});
