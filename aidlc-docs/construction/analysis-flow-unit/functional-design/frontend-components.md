# Frontend Components - Analysis Flow Unit

## Scope
Defines UI component structure, state behavior, and interaction flow for AN-04 through AN-06.

## Component Hierarchy
- `AnalysisPage`
- `AudioUploadForm`
- `UploadProgressPanel`
- `TranscriptionPanel`
- `TranscriptViewer`
- `QuestionInputForm`
- `AnalysisResultPanel`
- `AnalysisMetricSummary`
- `ExportControls`
- `AnalysisErrorBanner`

## Component Responsibilities

### AnalysisPage
- Orchestrates the full analysis workflow.
- Holds session references across upload, transcription, question entry, and results.

### AudioUploadForm
- Captures file selection and drag-and-drop upload.
- Performs client-side file size and file type checks.

### UploadProgressPanel
- Shows upload status and progress feedback.
- Displays success or error state after upload attempt.

### TranscriptionPanel
- Presents the explicit Transcribe action.
- Shows transcribing state, warnings, and completion status.

### TranscriptViewer
- Displays transcript text in a readable format.
- Uses generic speaker labels if diarization is unavailable.

### QuestionInputForm
- Captures one or more questions for transcript analysis.
- Enforces question count and length rules.

### AnalysisResultPanel
- Displays answers, summary, and any metrics.
- Preserves the order of submitted questions.

### AnalysisMetricSummary
- Highlights user-requested metrics in a compact summary area.
- Avoids over-emphasizing metrics that were not requested.

### ExportControls
- Supports copy and text download behaviors for V1.
- Keeps share/export interactions simple.

### AnalysisErrorBanner
- Shows upload, transcription, and analysis failures with retry affordances.

## Frontend State Model
### Local UI State
- `selectedFile`
- `isUploading`
- `uploadProgress`
- `sessionData`
- `transcriptionState`
- `transcriptData`
- `questions`
- `analysisState`
- `analysisResult`
- `errorState`

### Session-Scoped State (Backend Temporary)
- `sessionId`
- `uploadId`
- `transcriptSnapshot`
- `latestAnalysisRequest`
- `latestAnalysisResult`

## Interaction Flow
1. User selects and uploads an audio file.
2. UI shows upload progress and confirmation.
3. User explicitly starts transcription.
4. UI shows transcript once available.
5. User enters questions and starts analysis.
6. UI shows loading while analysis runs.
7. UI displays results, summary, metrics, and export controls.
8. On refresh, UI resumes from backend session state when available.

## Form Validation Rules
- File must be present and within size limits.
- Questions must be non-empty and within configured length bounds.
- The question set must stay within the small V1 limit.

## API Integration Points
- `POST /api/conversations/upload`
  - Triggered by `AudioUploadForm`
  - Returns upload and session metadata

- `POST /api/conversations/{uploadId}/transcribe`
  - Triggered by `TranscriptionPanel`
  - Returns transcript data and warning status

- `POST /api/conversations/{uploadId}/analyze`
  - Triggered by `QuestionInputForm`
  - Returns answers, summary, and optional metrics

## UX Behavior Rules
- Upload does not start transcription automatically.
- Transcription is a distinct user action.
- Low-confidence transcript output remains visible.
- Results are rendered in question order with copy/download options.
- Session-backed state survives refresh during the active analysis flow.
