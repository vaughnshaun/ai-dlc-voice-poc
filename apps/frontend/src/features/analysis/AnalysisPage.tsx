import { useEffect, useState } from "react";
import {
  createAnalysisJob,
  createTranscriptionJob,
  createUploadJob,
  exportAnalysis,
  getAnalysisJob,
  getTranscriptionJob,
  getUploadJob
} from "../../lib/api/analysis-api.js";
import { normalizeApiError } from "../../lib/api/error-handler.js";
import { AnalysisResultPanel } from "./components/AnalysisResultPanel.js";
import { AudioUploadForm } from "./components/AudioUploadForm.js";
import { QuestionInputForm } from "./components/QuestionInputForm.js";
import { TranscriptViewer } from "./components/TranscriptViewer.js";
import { TranscriptionPanel } from "./components/TranscriptionPanel.js";

export function AnalysisPage(): JSX.Element {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState("Idle");
  const [error, setError] = useState("");
  const [uploadJobId, setUploadJobId] = useState("");
  const [uploadId, setUploadId] = useState("");
  const [transcriptionJobId, setTranscriptionJobId] = useState("");
  const [transcriptId, setTranscriptId] = useState("");
  const [transcriptText, setTranscriptText] = useState("");
  const [transcriptWarning, setTranscriptWarning] = useState("");
  const [questions, setQuestions] = useState("");
  const [analysisJobId, setAnalysisJobId] = useState("");
  const [analysisResult, setAnalysisResult] = useState<
    Exclude<Awaited<ReturnType<typeof getAnalysisJob>>["result"], undefined> | null
  >(null);
  const [exportText, setExportText] = useState("");

  useEffect(() => {
    if (!uploadJobId) {
      return;
    }
    const timer = window.setInterval(async () => {
      const result = await getUploadJob(uploadJobId);
      if (result.status === "succeeded" && result.result) {
        setUploadId(result.result.uploadId);
        setStatus("Upload accepted");
        window.clearInterval(timer);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [uploadJobId]);

  useEffect(() => {
    if (!transcriptionJobId) {
      return;
    }
    const timer = window.setInterval(async () => {
      const result = await getTranscriptionJob(transcriptionJobId);
      if (result.status === "succeeded" && result.result) {
        setTranscriptId(result.result.transcriptId);
        setTranscriptText(result.result.transcriptText);
        setTranscriptWarning(result.result.warning ?? "");
        setStatus("Transcript ready");
        window.clearInterval(timer);
      }
      if (result.status === "failed") {
        setError(result.error ?? "Transcription failed");
        window.clearInterval(timer);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [transcriptionJobId]);

  useEffect(() => {
    if (!analysisJobId) {
      return;
    }
    const timer = window.setInterval(async () => {
      const result = await getAnalysisJob(analysisJobId);
      if (result.status === "succeeded" && result.result) {
        setAnalysisResult(result.result);
        setStatus("Analysis ready");
        window.clearInterval(timer);
      }
      if (result.status === "failed") {
        setError(result.error ?? "Analysis failed");
        window.clearInterval(timer);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [analysisJobId]);

  function runSafely(action: () => Promise<void>) {
    return action().catch((caught) => {
      const normalized = normalizeApiError(caught);
      setError(normalized.message);
      setStatus("Request failed");
    });
  }

  async function handleUpload() {
    if (!file) {
      return;
    }
    setStatus("Uploading...");
    setError("");
    const response = await createUploadJob(file);
    setUploadJobId(response.jobId);
  }

  async function handleTranscribe() {
    if (!uploadId) {
      return;
    }
    setStatus("Transcribing...");
    setError("");
    const response = await createTranscriptionJob(uploadId);
    setTranscriptionJobId(response.jobId);
  }

  async function handleAnalyze() {
    const questionList = questions
      .split("\n")
      .map((question) => question.trim())
      .filter(Boolean);
    setStatus("Analyzing...");
    setError("");
    const response = await createAnalysisJob({
      transcriptId,
      questions: questionList
    });
    setAnalysisJobId(response.jobId);
  }

  async function handleExport() {
    if (!analysisJobId) {
      return;
    }
    setExportText(await exportAnalysis(analysisJobId));
  }

  return (
    <>
      <section className="panel">
        <h2>Upload and transcribe</h2>
        <AudioUploadForm
          fileName={file?.name ?? ""}
          onFileChange={setFile}
          onSubmit={() => void runSafely(handleUpload)}
        />
        <TranscriptionPanel
          hasUpload={Boolean(uploadId)}
          transcriptText={transcriptText}
          warning={transcriptWarning}
          onTranscribe={() => void runSafely(handleTranscribe)}
        />
        <p className="status">{status}</p>
        {error ? <p className="error">{error}</p> : null}
      </section>

      <section className="panel">
        <TranscriptViewer transcriptText={transcriptText} />
        <QuestionInputForm
          disabled={!transcriptId}
          onChange={setQuestions}
          onSubmit={() => void runSafely(handleAnalyze)}
          value={questions}
        />
      </section>

      <section className="panel">
        <AnalysisResultPanel
          exportText={exportText}
          onExport={() => void runSafely(handleExport)}
          result={analysisResult}
        />
      </section>
    </>
  );
}
