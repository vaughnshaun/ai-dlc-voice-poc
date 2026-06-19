# Domain Entities - Generation Flow Unit

## Modeling Approach
Generation state is modeled with separate entities for:
- prompt request
- generated preview
- edited/approved script
- audio result
- speaker-level tone/mood markers

This follows the approved granularity and keeps state transitions explicit.

## Entity: PromptRequest
Purpose:
- Capture initial user intent for script generation.

Attributes:
- `requestId`
- `promptText`
- `conversationLengthOption`
- `createdAt`
- `requestedBySessionId`

Constraints:
- Prompt must pass configured length and non-empty validation.

## Entity: ToneMoodMarker
Purpose:
- Represent a speaker-specific tone/mood state starting at a defined point in the script.

Attributes:
- `markerId`
- `parentRevisionId`
- `speakerLabel`
- `startReferenceType`
- `startReferenceValue`
- `tone`
- `mood`
- `reviewLabel`
- `createdFrom` (`generated` | `user-adjusted`)

Constraints:
- Must reference exactly one valid speaker in V1 (`Customer` or `Agent`).
- Must align to a valid start location within the associated script revision.
- Later markers for the same speaker supersede earlier markers only from their own start point forward.

## Entity: ScriptPreview
Purpose:
- Represent generated preview before final approval.

Attributes:
- `previewId`
- `requestId`
- `scriptText`
- `tone`
- `mood`
- `toneDescription`
- `moodDescription`
- `markerSet`
- `estimatedTokens`
- `generatedAt`

Constraints:
- Contains exactly two labeled speakers in V1.
- Supports flexible conversational structure.
- Must include baseline marker coverage for each active speaker.
- Any preview-level tone/mood descriptions are auto-derived explanatory outputs, not user-editable or authoritative inputs.

## Entity: EditedScriptDraft
Purpose:
- Hold current editable working values while user iterates.

Attributes:
- `draftId`
- `previewId`
- `draftScriptText`
- `derivedToneSummary`
- `derivedMoodSummary`
- `draftMarkerSet`
- `lastEditedAt`
- `editRevisionNumber`
- `isSubmitted`

Constraints:
- Mutable until explicit submit.
- Current script revision remains authoritative over any derived summaries.
- Marker references must stay aligned to the current draft revision.
- Derived summaries and marker data are refreshed by automatic script parsing rather than manual expressive controls.

## Entity: ApprovedGenerationInput
Purpose:
- Immutable approved snapshot used by audio generation.

Attributes:
- `approvalId`
- `draftId`
- `finalScriptText`
- `finalDerivedToneSummary`
- `finalDerivedMoodSummary`
- `finalMarkerSet`
- `approvedAt`

Constraints:
- Script is required authoritative source.
- Marker set is required to express speaker-level style transitions.
- Immutable for each audio generation attempt.
- Final derived summaries come from automatic parsing of the approved script revision.

## Entity: AudioGenerationResult
Purpose:
- Represent outcome of audio generation attempt.

Attributes:
- `audioResultId`
- `approvalId`
- `status` (`ready` | `failed`)
- `audioReference`
- `audioFormat`
- `durationSeconds`
- `sizeBytes`
- `generationCostEstimate`
- `fidelityNotes` (optional)
- `completedAt`
- `failureReason` (optional)

Constraints:
- Failed result retains link to approved input for retry.

## Entity: GenerationSession
Purpose:
- Aggregate lifecycle container for user workflow.

Attributes:
- `sessionId`
- `currentState`
- `currentPreviewId`
- `currentDraftId`
- `currentApprovalId`
- `latestAudioResultId`
- `scriptGenerationCostEstimate`
- `audioGenerationCostEstimate`
- `currentMarkerRevisionId`
- `createdAt`
- `updatedAt`

Constraints:
- Maintained in temporary backend storage per approved V1 behavior.
- Supports resume/retry within active session.

## Relationships
- `PromptRequest` 1 -> 1..n `ScriptPreview`
- `ScriptPreview` 1 -> 1..n `ToneMoodMarker`
- `ScriptPreview` 1 -> 1..n `EditedScriptDraft`
- `EditedScriptDraft` 1 -> 0..1 `ApprovedGenerationInput`
- `ApprovedGenerationInput` 1 -> 0..n `AudioGenerationResult`
- `GenerationSession` references current active entities across the chain.

## Lifecycle Mapping
- `draft_prompt`: PromptRequest created.
- `script_ready`: ScriptPreview created.
- `marker_review_ready`: marker set available for review against current draft.
- `script_editing`: EditedScriptDraft active.
- `script_approved`: ApprovedGenerationInput created.
- `audio_generating`/`audio_ready`/`audio_failed`: AudioGenerationResult updated.
