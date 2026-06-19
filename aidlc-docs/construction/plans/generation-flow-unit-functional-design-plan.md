# Generation Flow Unit Functional Design Plan

## Objective
Define the detailed business logic, domain entities, validation rules, data flow, and frontend interaction model for the Generation Flow Unit in a technology-agnostic way.

## Unit Context
- Unit: Generation Flow Unit
- Stories in scope: GEN-01 through GEN-06
- Primary outcome: convert a prompt into a reviewed script and downloadable generated audio
- Included surfaces: generation API behavior, script/tone/mood logic, speaker-turn audio generation logic, preview/edit UI, audio playback/download UI

## Planning Checklist
- [x] Analyze unit definition, story assignments, and application design context
- [x] Define required functional design artifacts
- [x] Create context-specific clarification questions
- [x] Store the functional design plan in this document
- [x] Request user answers before artifact generation
- [x] Collect all completed answers from this plan
- [x] Analyze answers for ambiguity or contradictions
- [x] Add follow-up questions if ambiguities exist
- [x] Generate functional design artifacts
- [x] Prepare stage completion summary and approval prompt

## Planned Artifacts
- [x] Generate `aidlc-docs/construction/generation-flow-unit/functional-design/business-logic-model.md`
- [x] Generate `aidlc-docs/construction/generation-flow-unit/functional-design/business-rules.md`
- [x] Generate `aidlc-docs/construction/generation-flow-unit/functional-design/domain-entities.md`
- [x] Generate `aidlc-docs/construction/generation-flow-unit/functional-design/frontend-components.md`

## Clarification Questions
Please answer every question using the letter and/or short clarification after each [Answer]: tag.

### Question 1: Script Structure Model
How rigid should the generated conversation structure be in V1?

A) Strict template: greeting -> issue/request -> discussion -> resolution -> closing
B) Semi-structured: must include speaker turns and a logical progression, but exact sections can vary
C) Highly flexible: only require multi-turn dialogue and speaker labels
D) Different structure rules by conversation length
E) Other (describe after [Answer]:)

[Answer]: C

### Question 2: Tone and Mood Source of Truth
When the user edits the preview, what should be considered the authoritative input for audio generation?

A) Script text only; tone/mood are display hints
B) Tone/mood selection only; script wording is secondary
C) Both script and tone/mood equally authoritative and sent together
D) Script is authoritative, but tone/mood can override voice selection behavior
E) Other (describe after [Answer]:)

[Answer]: B

### Question 3: Speaker Modeling
How should the business logic treat speakers in V1 generation?

A) Exactly two speakers required: Customer and Agent
B) Two speakers preferred, but support any labeled speakers
C) Any number of labeled speakers allowed if script format is valid
D) Single speaker allowed for monologue scenarios
E) Other (describe after [Answer]:)

[Answer]: A

### Question 4: Edit Validation Strictness
How strict should validation be when a user edits generated script content?

A) Minimal: only require non-empty script and selected tone/mood
B) Moderate: require non-empty script, valid speaker labels, and max length constraints
C) Strong: require structural conversation checks, valid labels, and tone/mood consistency checks
D) Different rules for preview edit versus final submission
E) Other (describe after [Answer]:)

[Answer]: A

### Question 5: Voice Selection Business Rule
How should tone and mood influence voice assignment for TTS?

A) Tone controls voice choice; mood is metadata only
B) Mood controls voice choice; tone is metadata only
C) Tone and mood jointly influence voice/persona selection
D) Use fixed default voices in V1 regardless of tone/mood, but retain fields for future use
E) Other (describe after [Answer]:)

[Answer]: C

### Question 6: Audio Generation Failure Handling
If audio generation fails after script preview was approved, what business behavior should V1 follow?

A) Keep approved script in session and allow retry of audio generation only
B) Force user to regenerate script from the beginning
C) Keep script and allow user to edit again before retrying audio generation
D) Retry automatically once, then return failure
E) Other (describe after [Answer]:)

[Answer]: A

### Question 7: Frontend Editing Workflow
What should the preview/edit workflow optimize for?

A) Fast single-pass flow: generate -> quick edit -> audio
B) Safe review flow: generate -> inspect details -> edit -> confirm -> audio
C) Iterative tuning flow: repeatedly edit preview details before committing to audio
D) Different UX for demo users versus developer users
E) Other (describe after [Answer]:)

[Answer]: X, the user can keep editing and the final edit doesn't get submitted until they explicitly hit submit

### Question 8: Cost Feedback Timing
When should generation cost information be shown to the user in V1?

A) Only after script/audio operations complete
B) Estimated before submit and updated after completion
C) Only after audio generation completes
D) Show script-generation estimate and audio-generation estimate separately
E) Other (describe after [Answer]:)

[Answer]: D

### Question 9: Domain Entity Granularity
How should the functional design model generation state?

A) One aggregate entity for the whole generation session
B) Separate entities for prompt request, generated script preview, edited script, and audio result
C) Separate entities only for script and audio; prompt is transient input
D) Minimal entities in V1, with most state handled directly by workflows
E) Other (describe after [Answer]:)

[Answer]: B

### Question 10: Frontend State Persistence
How should frontend state behave during the generation workflow in V1?

A) Keep all generation state in-memory for the current page session only
B) Keep state in-memory plus browser refresh recovery for current session
C) Persist draft generation state to backend temporary storage
D) Persist only approved script and generated audio metadata
E) Other (describe after [Answer]:)

[Answer]: C

## Notes
- This stage should stay technology-agnostic and focus on business logic, domain rules, and user interaction behavior.
- Provider-specific implementation and infrastructure choices will be addressed in later construction stages.

---

## Dynamic Tone and Mood Continuation

## Objective
Extend the Generation Flow Unit functional design to support `GEN-05A`, where generated scripts carry speaker-specific tone and mood shift markers that remain authoritative through audio generation.

## Continuation Context
- Unit: Generation Flow Unit
- Incremental story in scope: `GEN-05A`
- Existing context reused: prior generation functional design artifacts plus updated requirements, story, execution-plan, and application-design docs

## Continuation Checklist
- [x] Reload generation unit context and existing functional design artifacts
- [x] Determine whether new clarification questions are required for the continuation
- [x] Update business workflow states and transitions for marker-aware generation
- [x] Update business rules for marker creation, editing, validation, and retry behavior
- [x] Update domain entities to model speaker-level tone/mood markers explicitly
- [x] Update frontend component behavior for marker review/edit flows
- [x] Validate cross-artifact consistency for the continuation
- [x] Prepare functional-design review prompt

## Clarification Assessment
- No new clarification questions were required for this continuation.
- The approved story and application design already define the needed functional direction clearly enough for technology-agnostic business design.
- Detailed marker normalization algorithms and provider-specific expression mapping remain intentionally deferred to later stages.

---

## Context-Derived Tone and Mood Follow-Up

## Objective
Refine the Generation Flow Unit functional design for `GEN-05B` so script context becomes the source of truth for expressive behavior, standalone tone/mood controls are no longer required inputs, and validation focuses only on actionable script or derivation failures.

## Continuation Context
- Unit: Generation Flow Unit
- Incremental story in scope: `GEN-05B`
- Existing context reused: current generation functional-design artifacts, `GEN-05A` continuation, updated requirements, updated user stories, and the context-derived execution plan

## Continuation Checklist
- [x] Reload generation unit context, existing functional design artifacts, and the `GEN-05B` story requirements
- [x] Determine whether new clarification questions are required for this continuation
- [x] Update business workflow states and decisions for script-authoritative expressive derivation
- [x] Update business rules to remove required standalone tone/mood controls from final-submit validation
- [x] Update domain entities so derived expressive guidance stays subordinate to the current script revision
- [x] Update frontend component behavior for script-first editing and derived expressive preview
- [x] Validate cross-artifact consistency for the continuation
- [x] Prepare functional-design review prompt

## Clarification Assessment
- No new clarification questions were required for this continuation.
- The approved story is specific about the source-of-truth shift: the current script revision governs expressive derivation and audio behavior.
- Provider-specific derivation algorithms and exact UI widgets remain intentionally deferred to later stages.
