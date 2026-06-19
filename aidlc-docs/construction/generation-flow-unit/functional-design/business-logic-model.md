# Business Logic Model - Generation Flow Unit

## Scope
This model defines business behavior for stories GEN-01 through GEN-06, including the `GEN-05A` continuation for dynamic speaker-specific tone and mood shifts and the `GEN-05B` follow-up that makes the script revision authoritative for expressive derivation.

## Core Workflow States
1. `draft_prompt`
2. `script_generating`
3. `script_ready`
4. `script_editing`
5. `marker_review_ready`
6. `script_approved`
7. `audio_generating`
8. `audio_ready`
9. `audio_failed`

## End-to-End Business Flow
1. User submits prompt and optional conversation length.
2. System validates prompt and creates generation request.
3. System generates conversation script with exactly two speakers (Customer, Agent).
4. System derives tone and mood metadata from generated conversation plus speaker-specific tone/mood shift markers.
5. System returns preview package (script + derived expressive summary + marker set + estimate data).
6. User enters iterative edit loop and can modify the script repeatedly while the system automatically re-parses the script and refreshes derived expressive guidance and marker alignment from the current revision.
7. System keeps marker review coupled to the current script revision before approval and replaces stale derived expressive state when the script meaningfully changes.
8. User explicitly submits the final script revision for audio generation, and the program uses the current auto-derived marker state for that revision.
9. System validates final submission by checking script shape, speaker parseability, and derivation viability rather than the presence of separate mandatory tone/mood inputs.
10. System chooses voice behavior using script-derived marker transitions, while script text remains required source content.
11. System returns audio result, metadata, generation cost estimate, and any fidelity notes when provider expressiveness is reduced.
12. If audio generation fails, system keeps approved script state and allows retry without forcing script regeneration.

## Business Process Decomposition

### Process A: Generate Script Preview
Input:
- Prompt
- Optional conversation length

Output:
- Generated script (two-speaker conversation)
- Tone and mood metadata
- Speaker-specific tone/mood shift markers
- Script-level estimate metadata

Rules:
- Script structure is flexible, but must be multi-turn dialogue with speaker labels.
- Exactly two speakers are required in V1.
- Marker set must identify the speaker each shift applies to and where the shift begins.
- Prompt validation occurs before generation.

### Process B: Edit and Approve Script
Input:
- Generated script package
- User edits over one or more iterations

Output:
- Final approved script
- Final auto-derived tone and mood context
- Final marker set aligned to the submitted script revision

Rules:
- User can iteratively edit until explicit submit.
- Derived expressive guidance and marker review stay coupled to the current draft revision through automatic script parsing.
- Submit event is the only transition from `script_editing` to `script_approved`.
- Final-submit validation is limited to actionable script, speaker-reference, and derivation issues.

### Process C: Generate Audio
Input:
- Final approved script
- Final marker set
- Optional audio format

Output:
- Audio asset reference
- Audio metadata (duration, size)
- Optional fidelity notes
- Audio generation cost estimate

Rules:
- Script is required and authoritative input.
- Marker transitions influence per-speaker voice style/persona choice over time.
- Failure transitions to `audio_failed` and supports retry from approved state.

## Decision Points

### DP-1: Is Prompt Valid?
- If valid: continue to generation.
- If invalid: return validation failure.

### DP-2: Is Generated Script Acceptable for Preview?
- If yes: publish preview.
- If no: return generation failure.

### DP-3: Are Marker References Still Aligned to the Current Draft?
- If yes: keep draft eligible for submit.
- If no: require marker refresh or correction before approval.

### DP-3A: Did the Current Script Revision Change Expressive Meaning?
- If yes: automatically re-parse the script and refresh derived expressive guidance and any dependent marker data before submit.
- If no: keep current derived expressive guidance.

### DP-4: Has User Explicitly Submitted Final Edit?
- If no: remain in edit loop.
- If yes: validate final values and move to audio generation.

### DP-5: Can Audio Be Generated?
- If yes: return audio package.
- If no: retain approved script and permit retry.

## Data Flow Summary
- Prompt flows into script-generation context.
- Generated script becomes editable preview object with attached marker set.
- Final submit emits immutable approval snapshot for audio generation attempt.
- Audio result is attached to generation session for playback/download.

## Business Invariants
- A generation session cannot produce audio without an approved final script.
- A generation session cannot produce audio without a marker set aligned to the approved script revision.
- Approved script content is immutable per audio attempt.
- Derived expressive guidance cannot override the meaning of the latest approved script revision.
- Each marker must reference exactly one recognized speaker and one valid shift start location.
- Failed audio generation does not erase approved script context.
- Generation cost estimates are tracked separately for script and audio operations.
