import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GenerationPage } from "../features/generation/GenerationPage.js";

const api = vi.hoisted(() => ({
  createScriptJob: vi.fn(),
  getScriptJob: vi.fn(),
  createAudioJob: vi.fn(),
  getAudioJob: vi.fn(),
  retryAudioJob: vi.fn()
}));

vi.mock("../lib/api/generation-api.js", () => api);

describe("GenerationPage", () => {
  beforeEach(() => {
    vi.useRealTimers();
    api.createScriptJob.mockReset();
    api.getScriptJob.mockReset();
    api.createAudioJob.mockReset();
    api.getAudioJob.mockReset();
  });

  afterEach(() => {
    cleanup();
  });

  it("renders generated preview and audio result", async () => {
    api.createScriptJob.mockResolvedValue({ jobId: "job-1", status: "running" });
    api.getScriptJob.mockResolvedValue({
      jobId: "job-1",
      status: "succeeded",
      result: {
        scriptId: "b3fe7374-bc1b-4c38-a93e-065001d988f4",
        revisionId: "rev-123",
        script: "Speaker A: Hello\nSpeaker B: Hi there",
        lines: [],
        tone: "professional",
        mood: "positive",
        toneDescription: "Warm and clear.",
        moodDescription: "Optimistic and helpful.",
        markers: [
          {
            markerId: "a-start",
            speaker: "Speaker A",
            startReferenceType: "line-index",
            startReferenceValue: 0,
            tone: "professional",
            mood: "positive",
            createdFrom: "generated"
          },
          {
            markerId: "b-start",
            speaker: "Speaker B",
            startReferenceType: "line-index",
            startReferenceValue: 1,
            tone: "sympathetic",
            mood: "neutral",
            createdFrom: "generated"
          }
        ],
        estimatedTokens: 100,
        estimatedCostUsd: "$0.0010"
      }
    });
    api.createAudioJob.mockResolvedValue({ jobId: "audio-1", status: "running" });
    api.getAudioJob.mockResolvedValue({
      jobId: "audio-1",
      status: "succeeded",
      result: {
        audioId: "audio-id",
        audioUrl: "data:audio/mp3;base64,aaaa",
        durationSeconds: 12,
        sizeBytes: 1024,
        generationCostEstimate: "$0.0400",
        fileName: "voice-metrics.mp3",
        fidelityNotes: [
          {
            code: "marker-approximation",
            message: "Speaker A transition was approximated."
          }
        ]
      }
    });

    render(<GenerationPage />);
    fireEvent.change(screen.getByTestId("generation-prompt-input"), {
      target: { value: "Create a support call between two people." }
    });
    fireEvent.click(screen.getByTestId("generation-submit-button"));
    await waitFor(
      () =>
        expect(screen.getByTestId("generation-script-textarea")).toHaveValue(
          "Speaker A: Hello\nSpeaker B: Hi there"
        ),
      { timeout: 2000 }
    );
    expect(screen.getByTestId("generation-marker-label-0")).toBeInTheDocument();
    expect(screen.queryByTestId("generation-tone-select")).not.toBeInTheDocument();
    expect(screen.queryByTestId("generation-mood-select")).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId("generation-audio-button"));
    expect(api.createAudioJob).toHaveBeenCalledWith(
      expect.objectContaining({
        audioFormat: "wav",
        revisionId: "rev-123"
      })
    );
    await waitFor(() => expect(screen.getByTestId("generation-download-link")).toBeInTheDocument(), {
      timeout: 2000
    });
    expect(screen.getByTestId("generation-fidelity-note-0")).toHaveTextContent("approximated");
  });

  it("blocks audio generation when the edited script cannot be derived", async () => {
    api.createScriptJob.mockResolvedValue({ jobId: "job-1", status: "running" });
    api.getScriptJob.mockResolvedValue({
      jobId: "job-1",
      status: "succeeded",
      result: {
        scriptId: "b3fe7374-bc1b-4c38-a93e-065001d988f4",
        revisionId: "rev-123",
        script: "Speaker A: Hello\nSpeaker B: Hi there",
        lines: [],
        tone: "professional",
        mood: "positive",
        toneDescription: "Warm and clear.",
        moodDescription: "Optimistic and helpful.",
        markers: [
          {
            markerId: "a-start",
            speaker: "Speaker A",
            startReferenceType: "line-index",
            startReferenceValue: 0,
            tone: "professional",
            mood: "positive",
            createdFrom: "generated"
          },
          {
            markerId: "b-start",
            speaker: "Speaker B",
            startReferenceType: "line-index",
            startReferenceValue: 1,
            tone: "sympathetic",
            mood: "neutral",
            createdFrom: "generated"
          }
        ],
        estimatedTokens: 100,
        estimatedCostUsd: "$0.0010"
      }
    });

    render(<GenerationPage />);
    fireEvent.change(screen.getByTestId("generation-prompt-input"), {
      target: { value: "Create a support call between two people." }
    });
    fireEvent.click(screen.getByTestId("generation-submit-button"));

    await waitFor(
      () => expect(screen.getByTestId("generation-script-textarea")).toBeInTheDocument(),
      { timeout: 2000 }
    );

    fireEvent.change(screen.getByTestId("generation-script-textarea"), {
      target: { value: "Narrator: Hello" }
    });

    expect(screen.getByTestId("generation-derived-error")).toHaveTextContent("Speaker A");
    expect(screen.getByTestId("generation-audio-button")).toBeDisabled();
  });
});
