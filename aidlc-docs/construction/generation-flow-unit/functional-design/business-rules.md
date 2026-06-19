# Business Rules - Generation Flow Unit

## Rule Categories
- Input and validation rules
- Conversation structure rules
- Marker derivation and alignment rules
- Edit and approval rules
- Audio generation and retry rules
- Cost and feedback rules

## Input and Validation Rules

### BR-VAL-01 Prompt Required
A prompt is required to start script generation.

### BR-VAL-02 Prompt Length
Prompt length must satisfy configured minimum/maximum limits.

### BR-VAL-03 Script-First Submit Validation
At final submit for audio generation, V1 validates only what is required to interpret the script into audio behavior:
- Script is non-empty
- Speaker labels are parseable for the V1 speaker model
- Any required derived marker references remain aligned to the current script revision
- Derivation has not failed in a way that materially prevents audio generation

### BR-VAL-04 Two-Speaker Label Requirement
Final script must include exactly two recognized speakers for V1:
- Customer
- Agent

### BR-VAL-05 Marker Alignment Requirement
Any submitted marker set must reference only valid `Customer` or `Agent` speaker labels and valid shift start locations within the submitted script revision.

## Conversation Structure Rules

### BR-STR-01 Flexible Structure
Generated conversations are flexible in structure and do not require fixed section templates.

### BR-STR-02 Multi-Turn Requirement
Generated conversation must contain multiple alternating speaker turns.

### BR-STR-03 Speaker Label Preservation
Speaker labels must remain explicit and machine-parseable across generation and editing.

## Marker Derivation and Alignment Rules

### BR-MARK-01 Script-Derived Marker Source
Tone and mood shift markers must be derived from script content rather than treated as one static conversation-wide style.

### BR-MARK-02 Baseline Marker Coverage
Each active speaker must have an initial baseline marker before any later tone or mood transition is applied.

### BR-MARK-03 Speaker-Specific Independence
A marker change for one speaker cannot implicitly overwrite the other speaker's current tone or mood state.

### BR-MARK-04 Revision Consistency
When script content changes in a way that invalidates marker references, the marker set must be refreshed or corrected before final approval.

### BR-MARK-05 Human-Reviewable Structure
Marker information must remain reviewable in the preview/edit workflow and not exist only as hidden backend metadata.

### BR-MARK-06 Script Revision Authority
The latest script revision is the source of truth for derived tone and mood behavior; derived guidance and marker interpretations must be recomputed or invalidated when they conflict with the current script.

### BR-MARK-06A Automatic Script Parsing
The program must automatically parse the current script revision to derive tone, mood, and speaker-level expressive changes for audio generation; users are not responsible for supplying separate expressive control inputs.

### BR-MARK-07 Explicit Cue Recognition
If the script explicitly indicates a delivery change for a speaker, the derivation model must treat that cue as affecting the relevant speaker segment in the generated audio behavior.

### BR-MARK-08 Implicit Context Support
If the script implies a meaningful tone or mood shift without explicit marker phrasing, the system may derive that shift as long as the result stays consistent with the approved speaker-level marker model.

## Edit and Approval Rules

### BR-EDIT-01 Iterative Editing Allowed
Users may iteratively edit the script before submitting, and the system must automatically refresh derived expressive guidance after each meaningful revision.

### BR-EDIT-02 Explicit Submit Gate
Only explicit submit transitions the session to approved state.

### BR-EDIT-03 Authoritative Submit Payload
Final submit payload must include:
- Script (required authoritative content)
- Any current derived expressive context or marker data needed to preserve speaker-specific tone/mood transitions

### BR-EDIT-04 Approved Snapshot
When submitted, a snapshot of final values is created and used for the audio attempt.

### BR-EDIT-05 No Implicit Marker Reuse Across Invalid Revisions
The system cannot silently reuse stale marker references after structural script edits that change where transitions begin.

### BR-EDIT-06 No Required Standalone Expressive Controls
The user-facing flow must not require separate manual tone/mood selections as a prerequisite for audio generation when the script itself can supply or support expressive derivation.

### BR-EDIT-07 No Manual Expressive Controls
The primary generation flow must not expose standalone tone or mood controls at all; expressive behavior is derived automatically from the script content.

## Audio Generation and Retry Rules

### BR-AUD-01 Script Required for Audio
Audio generation cannot proceed without approved script content.

### BR-AUD-02 Tone and Mood Influence Voice Selection
Marker-defined tone and mood transitions jointly influence per-speaker voice style/persona choice for TTS over the course of the script.

### BR-AUD-03 Failure Recovery Without Regeneration
If audio generation fails, keep approved snapshot and allow retry of audio generation only.

### BR-AUD-04 No Hidden Auto-Retry
Do not perform implicit automatic retries in endpoint flow for V1.

### BR-AUD-05 Best-Effort Expressiveness Disclosure
If the provider cannot fully honor requested marker transitions, the system may continue with best-effort output but must attach fidelity notes or equivalent warning context.

## Cost and Feedback Rules

### BR-COST-01 Separate Cost Visibility
Generation UI should expose script-generation and audio-generation estimates as separate values.

### BR-COST-02 Post-Operation Estimate Binding
Cost values shown to users are bound to completed operations, not speculative totals.

## Error Handling Rules

### BR-ERR-01 Validation Errors Are Immediate
Input/edit validation failures are returned immediately with actionable messages.

### BR-ERR-04 Derivation Failures Must Explain the Script Problem
If the system cannot derive expressive behavior from part or all of the current script, the error must explain what portion of the script could not be interpreted and what the user can adjust.

### BR-ERR-02 Generation Failures Preserve Session
Script generation or audio generation failures do not invalidate active generation session unless explicitly reset by user.

### BR-ERR-03 User-Controlled Retry
Retries are user-triggered from a known previous stable state.

## Priority and Conflict Resolution
1. Marker alignment and valid-speaker rules override preview-display hints.
2. Latest script revision authority overrides stale draft metadata and stale derived expressive guidance.
3. Speaker requirements override flexible structure preferences.
4. Session preservation and user-driven retry override forced regeneration behaviors.
