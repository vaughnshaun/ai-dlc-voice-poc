# Frontend Components - Generation Flow Unit

## Scope
Defines UI component structure, state behavior, and interaction flow for GEN-03 through GEN-06, including the `GEN-05A` continuation and the `GEN-05B` script-authoritative follow-up.

## Component Hierarchy
- `GenerationPage`
- `GenerationPromptForm`
- `GenerationPreviewPanel`
- `ScriptEditor`
- `DerivedToneMoodSummary`
- `ToneMoodMarkerTimeline`
- `GenerationCostPanel`
- `AudioResultPanel`
- `AudioPlayerControls`
- `GenerationErrorBanner`

## Component Responsibilities

### GenerationPage
- Orchestrates full generation workflow states.
- Holds current session references and stage transitions.

### GenerationPromptForm
- Captures prompt and length options.
- Triggers script generation request.
- Displays input validation feedback.

### GenerationPreviewPanel
- Displays script preview content and metadata.
- Shows speaker-labeled conversation output.
- Surfaces marker-aware tone/mood change information for human review.

### ScriptEditor
- Supports iterative script edits.
- Tracks revision changes until explicit submit.

### DerivedToneMoodSummary
- Shows the currently derived tone/mood guidance for the latest script revision.
- Explains expressive changes as contextual output instead of required manual input.
- Surfaces refresh, warning, or derivation-problem states when script edits invalidate prior guidance.
- Does not provide editable controls for tone or mood.

### ToneMoodMarkerTimeline
- Displays ordered speaker-specific tone/mood markers.
- Highlights which speaker each marker applies to and where the shift begins.
- Supports marker review and any lightweight edits allowed by the workflow.

### GenerationCostPanel
- Shows script-generation estimate and audio-generation estimate separately.

### AudioResultPanel
- Displays audio generation status and result metadata.
- Hosts download action and result summary.

### AudioPlayerControls
- Provides play/pause/progress/seek interactions for generated audio.

### GenerationErrorBanner
- Shows validation or generation failures with retry affordances.

## Frontend State Model
### Local UI State
- `promptInput`
- `conversationLength`
- `isGeneratingScript`
- `previewData`
- `editableDraft`
- `markerDraft`
- `isSubmittingAudio`
- `audioResult`
- `errorState`

### Session-Scoped State (Backend Temporary)
- `sessionId`
- `approvedInputSnapshot`
- `latestAudioAttemptState`

## Interaction Flow
1. User enters prompt and requests script generation.
2. UI shows loading and then preview.
3. UI shows tone/mood markers alongside the generated script.
4. User iteratively edits the script while the program automatically parses the draft and keeps derived expressive guidance and marker review aligned to the current revision.
5. On explicit submit, UI sends the final script revision and its aligned auto-derived marker-aware expressive payload.
6. UI shows audio generation progress.
7. UI displays audio result, playback/download actions, and any fidelity notes.
8. On audio failure, UI keeps approved data and offers retry of audio generation.

## Form Validation Rules
- Prompt required and within allowed length limits.
- On final submit: script non-empty, speaker labels for Customer/Agent must be parseable, and marker/derivation state must still align to the current draft.
- Speaker labels for Customer/Agent must be parseable.
- Marker references must map to valid speaker labels and valid shift start positions in the current draft.

## API Integration Points
- `POST /api/conversations/generate-script`
  - Triggered by `GenerationPromptForm`
  - Returns preview package, marker set, and script-side estimate

- `POST /api/conversations/generate-audio`
  - Triggered by explicit submit action
  - Receives final script + tone/mood marker payload
  - Returns audio package, audio-side estimate, and optional fidelity notes

## UX Behavior Rules
- Edits are not auto-submitted.
- Explicit submit is required to generate audio.
- Script remains authoritative content input.
- Derived tone/mood guidance and markers influence voice behavior but do not replace script content.
- Cost panel distinguishes script and audio operation estimates.
- Marker changes must stay understandable to the user during review, not hidden behind opaque backend processing.
- Standalone tone/mood controls are not present in the primary generation flow.
- The program automatically parses the script to determine tone, mood, and speaker-level expressive changes for audio generation.
