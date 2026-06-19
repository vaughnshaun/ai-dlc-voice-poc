import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AnalysisPage } from "../features/analysis/AnalysisPage.js";

const api = vi.hoisted(() => ({
  createUploadJob: vi.fn(),
  getUploadJob: vi.fn(),
  createTranscriptionJob: vi.fn(),
  getTranscriptionJob: vi.fn(),
  createAnalysisJob: vi.fn(),
  getAnalysisJob: vi.fn(),
  exportAnalysis: vi.fn()
}));

vi.mock("../lib/api/analysis-api.js", () => api);

describe("AnalysisPage", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    vi.useRealTimers();
    Object.values(api).forEach((mockFn) => mockFn.mockReset());
  });

  it("walks through upload, transcription, and analysis", async () => {
    api.createUploadJob.mockResolvedValue({ jobId: "upload-job", status: "running" });
    api.getUploadJob.mockResolvedValue({
      jobId: "upload-job",
      status: "succeeded",
      result: {
        uploadId: "6e1f4f66-cd4e-4d26-81e5-db7a82f2d620",
        accepted: true,
        fileName: "call.mp3",
        sizeBytes: 1024
      }
    });
    api.createTranscriptionJob.mockResolvedValue({ jobId: "transcribe-job", status: "running" });
    api.getTranscriptionJob.mockResolvedValue({
      jobId: "transcribe-job",
      status: "succeeded",
      result: {
        transcriptId: "a3a0e722-3af2-45d4-b9da-80f9edccbb6d",
        transcriptText: "Speaker A: Hello\nSpeaker B: Hi",
        confidence: 0.91,
        lines: [
          { speaker: "Speaker A", text: "Hello", confidence: 0.91 },
          { speaker: "Speaker B", text: "Hi", confidence: 0.91 }
        ]
      }
    });
    api.createAnalysisJob.mockResolvedValue({ jobId: "analysis-job", status: "running" });
    api.getAnalysisJob.mockResolvedValue({
      jobId: "analysis-job",
      status: "succeeded",
      result: {
        analysisId: "34c9963d-a3f0-47f0-b6c5-bfd0b43c3375",
        summary: "The caller asked for help and got it.",
        answers: [{ question: "What happened?", answer: "Support resolved the issue." }],
        metrics: [{ name: "sentiment", value: 0.7, description: "Positive outcome" }],
        exportText: "export"
      }
    });

    render(<AnalysisPage />);
    const file = new File(["abc"], "call.mp3", { type: "audio/mpeg" });
    fireEvent.change(screen.getByTestId("analysis-file-input"), {
      target: { files: [file] }
    });
    fireEvent.click(screen.getByTestId("analysis-upload-button"));
    await waitFor(() => expect(screen.getByTestId("analysis-transcribe-button")).toBeEnabled(), {
      timeout: 2000
    });
    fireEvent.click(screen.getByTestId("analysis-transcribe-button"));
    await waitFor(() => expect(screen.getAllByText(/Speaker A: Hello/)).toHaveLength(2), {
      timeout: 2000
    });
    fireEvent.change(screen.getByTestId("analysis-questions-textarea"), {
      target: { value: "What happened?" }
    });
    fireEvent.click(screen.getByTestId("analysis-run-button"));
    await waitFor(() => expect(screen.getByText(/Support resolved the issue/)).toBeInTheDocument(), {
      timeout: 2000
    });
  });

  it("shows an actionable error when upload is rejected for size", async () => {
    api.createUploadJob.mockRejectedValue({
      status: 413,
      code: "FILE_TOO_LARGE",
      message: "Audio uploads are limited to 50 MB",
      requestId: "request-789",
      retryable: false
    });

    render(<AnalysisPage />);
    const file = new File(["abc"], "call.mp3", { type: "audio/mpeg" });
    fireEvent.change(screen.getByTestId("analysis-file-input"), {
      target: { files: [file] }
    });
    fireEvent.click(screen.getByTestId("analysis-upload-button"));

    await waitFor(() => expect(screen.getByText("Audio uploads are limited to 50 MB")).toBeInTheDocument());
    expect(screen.getByText("Request failed")).toBeInTheDocument();
  });
});
