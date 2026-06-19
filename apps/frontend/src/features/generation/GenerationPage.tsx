import {
  createScriptRevisionId,
  deriveScriptStyle,
  type FidelityNote,
  type Tone,
  type Mood,
  type ToneMoodMarker
} from "@voice-metrics/contracts";
import { useEffect, useState } from "react";
import {
  createAudioJob,
  createScriptJob,
  getAudioJob,
  getScriptJob,
  retryAudioJob
} from "../../lib/api/generation-api.js";
import { normalizeApiError } from "../../lib/api/error-handler.js";

function createRevisionId(script: string): string {
  return createScriptRevisionId(script);
}

function deriveDraftStyle(script: string): {
  tone: Tone;
  mood: Mood;
  toneDescription: string;
  moodDescription: string;
  markers: ToneMoodMarker[];
  derivationError: string;
} {
  try {
    const derived = deriveScriptStyle(
      script
        .replace(/\r\n/g, "\n")
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line, index) => {
          const match = line.match(/^(Speaker A|Speaker B):\s*(.+)$/);
          if (!match) {
            throw new Error(
              `Line ${index + 1} must use the format "Speaker A: ..." or "Speaker B: ..."`
            );
          }

          return {
            speaker: match[1] as "Speaker A" | "Speaker B",
            text: match[2]
          };
        })
    );

    return {
      tone: derived.tone,
      mood: derived.mood,
      toneDescription: derived.toneDescription,
      moodDescription: derived.moodDescription,
      markers: derived.markers,
      derivationError: ""
    };
  } catch (caught) {
    return {
      tone: "professional",
      mood: "neutral",
      toneDescription: "Derived tone guidance is unavailable for the current draft.",
      moodDescription: "Derived mood guidance is unavailable for the current draft.",
      markers: [],
      derivationError:
        caught instanceof Error
          ? caught.message
          : "The script could not be interpreted well enough to derive tone and mood."
    };
  }
}

export function GenerationPage(): JSX.Element {
  const [prompt, setPrompt] = useState("");
  const [conversationLength, setConversationLength] = useState<"short" | "medium" | "long">(
    "medium"
  );
  const [status, setStatus] = useState("Idle");
  const [error, setError] = useState("");
  const [scriptJobId, setScriptJobId] = useState("");
  const [audioJobId, setAudioJobId] = useState("");
  const [preview, setPreview] = useState<{
    scriptId: string;
    revisionId: string;
    script: string;
    tone: Tone;
    mood: Mood;
    markers: ToneMoodMarker[];
    toneDescription: string;
    moodDescription: string;
    estimatedCostUsd: string;
  } | null>(null);
  const [draft, setDraft] = useState<{
    revisionId: string;
    script: string;
    tone: Tone;
    mood: Mood;
    toneDescription: string;
    moodDescription: string;
    markers: ToneMoodMarker[];
    derivationError: string;
  } | null>(null);
  const [audio, setAudio] = useState<{
    audioUrl: string;
    fileName: string;
    durationSeconds: number;
    sizeBytes: number;
    generationCostEstimate: string;
    fidelityNotes?: FidelityNote[];
  } | null>(null);

  useEffect(() => {
    if (!scriptJobId) {
      return;
    }
    const timer = window.setInterval(async () => {
      const result = await getScriptJob(scriptJobId);
      if (result.status === "succeeded" && result.result) {
        setPreview(result.result);
        setDraft({
          revisionId: result.result.revisionId,
          script: result.result.script,
          tone: result.result.tone,
          mood: result.result.mood,
          toneDescription: result.result.toneDescription,
          moodDescription: result.result.moodDescription,
          markers: result.result.markers,
          derivationError: ""
        });
        setStatus("Preview ready");
        window.clearInterval(timer);
      }
      if (result.status === "failed") {
        setError(result.error ?? "Generation failed");
        setStatus("Generation failed");
        window.clearInterval(timer);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [scriptJobId]);

  useEffect(() => {
    if (!audioJobId) {
      return;
    }
    const timer = window.setInterval(async () => {
      const result = await getAudioJob(audioJobId);
      if (result.status === "succeeded" && result.result) {
        setAudio(result.result);
        setStatus("Audio ready");
        window.clearInterval(timer);
      }
      if (result.status === "failed") {
        setError(result.error ?? "Audio generation failed");
        setStatus("Audio generation failed");
        window.clearInterval(timer);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [audioJobId]);

  async function handleGeneratePreview(event: React.FormEvent) {
    event.preventDefault();
    setStatus("Generating preview...");
    setError("");
    setAudio(null);
    const response = await createScriptJob({ prompt, conversationLength });
    setScriptJobId(response.jobId);
  }

  async function handleGenerateAudio() {
    if (!preview || !draft) {
      return;
    }
    setStatus("Generating audio...");
    setError("");
    const response = await createAudioJob({
      scriptId: preview.scriptId,
      revisionId: draft.revisionId,
      script: draft.script,
      audioFormat: "wav"
    });
    setAudioJobId(response.jobId);
  }

  async function handleRetry() {
    if (!audioJobId) {
      return;
    }
    setStatus("Retrying audio...");
    setError("");
    const response = await retryAudioJob(audioJobId);
    setAudioJobId(response.jobId);
  }

  function withErrorBoundary(action: () => Promise<void>) {
    return action().catch((caught) => {
      const normalized = normalizeApiError(caught);
      setError(normalized.message);
      setStatus("Request failed");
    });
  }

  function updateDraftScript(script: string) {
    setDraft((current) =>
      current
        ? {
            ...current,
            script,
            revisionId: createRevisionId(script),
            ...deriveDraftStyle(script)
          }
        : current
    );
  }

  return (
    <>
      <section className="panel">
        <h2>Generate a conversation</h2>
        <form className="stack" onSubmit={(event) => void withErrorBoundary(() => handleGeneratePreview(event))}>
          <label className="stack">
            Prompt
            <textarea
              data-testid="generation-prompt-input"
              rows={6}
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              placeholder="Describe the conversation you want to generate."
            />
          </label>
          <label className="stack">
            Length
            <select
              data-testid="generation-length-select"
              value={conversationLength}
              onChange={(event) =>
                setConversationLength(event.target.value as "short" | "medium" | "long")
              }
            >
              <option value="short">Short</option>
              <option value="medium">Medium</option>
              <option value="long">Long</option>
            </select>
          </label>
          <button className="button primary" data-testid="generation-submit-button" type="submit">
            Create preview
          </button>
        </form>
        <p className="status">{status}</p>
        {error ? <p className="error">{error}</p> : null}
      </section>

      <section className="panel">
        <h2>Preview and edit</h2>
        {draft ? (
          <div className="stack">
            <div className="badge-row">
              <span className="badge">Tone: {draft.tone}</span>
              <span className="badge">Mood: {draft.mood}</span>
              <span className="badge">Revision: {draft.revisionId}</span>
              <span className="badge">
                Estimated prompt cost: {preview?.estimatedCostUsd ?? "$0.0000"}
              </span>
            </div>
            <p>{draft.toneDescription}</p>
            <p>{draft.moodDescription}</p>
            <textarea
              data-testid="generation-script-textarea"
              rows={14}
              value={draft.script}
              onChange={(event) => updateDraftScript(event.target.value)}
            />
            <div className="stack">
              <h3>Derived expressive changes</h3>
              <p className="muted">
                Tone and mood are derived automatically from the current script. Edit the script to
                change how the generated audio should sound.
              </p>
              {draft.derivationError ? (
                <p className="error" data-testid="generation-derived-error">
                  {draft.derivationError}
                </p>
              ) : null}
              {draft.markers.map((marker, index) => (
                <div className="grid-two" key={marker.markerId}>
                  <p data-testid={`generation-marker-label-${index}`}>
                    {marker.reviewLabel ?? `Derived change ${index + 1}`}
                  </p>
                  <p>
                    {marker.speaker} line {marker.startReferenceValue + 1}: {marker.tone} / {marker.mood}
                  </p>
                </div>
              ))}
            </div>
            <div className="actions">
              <button
                className="button primary"
                data-testid="generation-audio-button"
                disabled={Boolean(draft.derivationError)}
                type="button"
                onClick={() => void withErrorBoundary(handleGenerateAudio)}
              >
                Generate audio
              </button>
              <button
                className="button"
                type="button"
                onClick={() =>
                  setDraft(
                    preview
                      ? {
                          revisionId: preview.revisionId,
                          script: preview.script,
                          tone: preview.tone,
                          mood: preview.mood,
                          toneDescription: preview.toneDescription,
                          moodDescription: preview.moodDescription,
                          markers: preview.markers,
                          derivationError: ""
                        }
                      : null
                  )
                }
              >
                Reset to generated
              </button>
            </div>
          </div>
        ) : (
          <p className="muted">Generate a preview to unlock inline editing.</p>
        )}
      </section>

      <section className="panel">
        <h2>Audio output</h2>
        {audio ? (
          <div className="stack">
            <audio controls data-testid="generation-audio-player" src={audio.audioUrl} />
            <div className="badge-row">
              <span className="badge">{audio.durationSeconds}s</span>
              <span className="badge">{audio.sizeBytes} bytes</span>
              <span className="badge">{audio.generationCostEstimate}</span>
            </div>
            {audio.fidelityNotes?.length ? (
              <div className="stack">
                <h3>Fidelity notes</h3>
                {audio.fidelityNotes.map((note, index) => (
                  <p data-testid={`generation-fidelity-note-${index}`} key={`${note.code}-${index}`}>
                    {note.message}
                  </p>
                ))}
              </div>
            ) : null}
            <a
              className="button primary"
              data-testid="generation-download-link"
              download={audio.fileName}
              href={audio.audioUrl}
            >
              Download audio
            </a>
          </div>
        ) : (
          <div className="stack">
            <p className="muted">Your generated audio will appear here.</p>
            {audioJobId ? (
              <button className="button" type="button" onClick={() => void withErrorBoundary(handleRetry)}>
                Retry latest audio job
              </button>
            ) : null}
          </div>
        )}
      </section>
    </>
  );
}
