# Business Logic Model - Analysis Flow Unit

## Scope
This model defines business behavior for stories AN-01 through AN-06.

## Core Workflow States
1. `upload_ready`
2. `uploading`
3. `uploaded`
4. `transcription_requested`
5. `transcribing`
6. `transcribed`
7. `analysis_ready`
8. `analyzing`
9. `analysis_ready_with_results`
10. `analysis_failed`

## End-to-End Business Flow
1. User selects an audio file and uploads it.
2. System validates file type, size, and basic audio suitability.
3. User explicitly clicks Transcribe after upload succeeds.
4. System creates a transcription session and processes the audio.
5. System returns a readable transcript, using generic speaker labels if diarization is unavailable.
6. User enters one or more questions and starts analysis.
7. System validates the question set and runs analysis against the transcript.
8. System returns question answers and a summary, plus user-defined metrics when requested.
9. User can keep the transcript session across refreshes during the active flow.
10. If transcription or analysis is incomplete or low confidence, the system allows progress with warning rather than blocking the whole flow.

## Business Process Decomposition

### Process A: Upload Audio
Input:
- Audio file

Output:
- Upload confirmation
- Upload session reference

Rules:
- File must be a supported audio format.
- File size must remain within V1 limits.
- Upload creates the session foundation for downstream work.

### Process B: Transcribe Audio
Input:
- Upload session reference
- Explicit user request to transcribe

Output:
- Transcript text
- Speaker labels or generic speaker placeholders
- Transcript quality warning data

Rules:
- Transcription does not start automatically on upload.
- User action is required to begin transcription.
- Low-confidence transcript can still be used with a warning.

### Process C: Analyze Transcript
Input:
- Transcript text
- User questions

Output:
- Answers aligned to each question
- Summary of key findings
- Optional metrics derived from user-selected questions

Rules:
- Analysis is question-driven.
- V1 may return only metrics requested by the user.
- Follow-up question runs create fresh analysis sessions rather than appending to prior results.

### Process D: Present Results
Input:
- Analysis output

Output:
- Readable results panel
- Export/download action

Rules:
- Copy and text download are supported.
- Results remain readable even if diarization is unavailable.
- Session-backed state survives refresh within the active workflow.

## Decision Points

### DP-1: Is Uploaded File Valid?
- If valid: allow upload completion.
- If invalid: return immediate validation failure.

### DP-2: Has User Requested Transcription?
- If no: remain idle after upload.
- If yes: start transcription workflow.

### DP-3: Is Transcript Good Enough for Analysis?
- If yes: allow analysis.
- If partially degraded: allow analysis with warning.
- If unavailable: fail analysis request.

### DP-4: Are Questions Valid?
- If yes: run analysis.
- If no: return validation failure.

### DP-5: Are Results Ready?
- If yes: render results.
- If no: keep current session state and allow retry.

## Data Flow Summary
- Uploaded file becomes the session anchor.
- Transcript becomes the source of truth for question analysis.
- Questions are evaluated against the transcript and user-defined analysis context.
- Results are tied to the same backend session so users can refresh without losing the flow.

## Business Invariants
- Analysis cannot begin without a transcript.
- Transcription must be explicitly requested by the user in V1.
- Results should preserve one answer per submitted question.
- Metrics are optional unless requested by the user.
- Export behavior is limited to copy and text download in V1.
