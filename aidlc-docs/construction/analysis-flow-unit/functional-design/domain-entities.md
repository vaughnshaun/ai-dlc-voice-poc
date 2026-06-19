# Domain Entities - Analysis Flow Unit

## Modeling Approach
Analysis state is modeled with separate entities for:
- upload session
- transcription result
- transcript snapshot
- analysis request
- analysis result

This keeps upload, transcription, and question analysis concerns separated and makes refresh-safe session behavior explicit.

## Entity: UploadSession
Purpose:
- Capture the uploaded audio workflow anchor.

Attributes:
- `sessionId`
- `uploadId`
- `fileName`
- `fileSizeBytes`
- `audioFormat`
- `uploadStatus`
- `createdAt`
- `updatedAt`

Constraints:
- Must reference a valid audio upload.
- Serves as the top-level session anchor for the analysis flow.

## Entity: TranscriptionResult
Purpose:
- Represent the transcript produced from the uploaded file.

Attributes:
- `transcriptionId`
- `sessionId`
- `transcriptText`
- `speakerLabels`
- `confidence`
- `language`
- `transcriptionStatus`
- `createdAt`

Constraints:
- May contain generic speaker labels if diarization is unavailable.
- Low-confidence transcripts remain usable with warning metadata.

## Entity: TranscriptSnapshot
Purpose:
- Preserve the transcript state used as input to analysis.

Attributes:
- `transcriptSnapshotId`
- `sessionId`
- `transcriptText`
- `speakerLabels`
- `snapshotCreatedAt`

Constraints:
- Analysis requests should reference a stable transcript snapshot.
- Snapshot supports refresh-safe session continuity.

## Entity: AnalysisRequest
Purpose:
- Capture the user's requested questions and analysis preferences.

Attributes:
- `analysisRequestId`
- `sessionId`
- `questions`
- `analysisType`
- `format`
- `requestedAt`

Constraints:
- Questions must be within configured length limits.
- Question list is intentionally small for V1.

## Entity: AnalysisResult
Purpose:
- Represent the answer set returned from the transcript analysis run.

Attributes:
- `analysisResultId`
- `analysisRequestId`
- `answers`
- `summary`
- `metrics`
- `resultStatus`
- `completedAt`
- `warningMessage` (optional)

Constraints:
- One answer is produced per question.
- Metrics are optional and reflect the user request.
- A fresh analysis request yields a fresh result entity.

## Relationships
- `UploadSession` 1 -> 1..n `TranscriptionResult`
- `UploadSession` 1 -> 1..n `AnalysisRequest`
- `TranscriptionResult` 1 -> 1..n `TranscriptSnapshot`
- `AnalysisRequest` 1 -> 1..1 `AnalysisResult`
- `TranscriptSnapshot` 1 -> 1..n `AnalysisRequest`

## Lifecycle Mapping
- `upload_ready`: UploadSession created.
- `uploaded`: Upload stored and validated.
- `transcribing`: TranscriptionResult in progress.
- `transcribed`: TranscriptSnapshot available.
- `analysis_ready`: AnalysisRequest created.
- `analyzing`: AnalysisResult in progress.
- `analysis_ready_with_results`: AnalysisResult complete.
- `analysis_failed`: AnalysisResult failed but session remains available.
