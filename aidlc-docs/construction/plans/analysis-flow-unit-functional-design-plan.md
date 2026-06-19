# Analysis Flow Unit Functional Design Plan

## Objective
Define the detailed business logic, domain entities, validation rules, data flow, and frontend interaction model for the Analysis Flow Unit in a technology-agnostic way.

## Unit Context
- Unit: Analysis Flow Unit
- Stories in scope: AN-01 through AN-06
- Primary outcome: upload an audio conversation, transcribe it, ask custom questions, and review answers and metrics
- Included surfaces: upload workflow, transcription workflow, analysis/question workflow, transcript display, and results presentation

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
- [x] Generate `aidlc-docs/construction/analysis-flow-unit/functional-design/business-logic-model.md`
- [x] Generate `aidlc-docs/construction/analysis-flow-unit/functional-design/business-rules.md`
- [x] Generate `aidlc-docs/construction/analysis-flow-unit/functional-design/domain-entities.md`
- [x] Generate `aidlc-docs/construction/analysis-flow-unit/functional-design/frontend-components.md`

## Clarification Questions
Please answer every question using the letter and/or short clarification after each [Answer]: tag.

### Question 1: Transcription Trigger
When should audio transcription begin in V1?

A) Automatically right after upload succeeds
B) Only after the user explicitly clicks Transcribe
C) Automatically, but the user can cancel before it starts
X) Other (please describe after [Answer]: tag below)

[Answer]: B

### Question 2: Follow-Up Analysis Behavior
What should analysis results optimize for when the user asks more questions on the same conversation?

A) Reuse the same transcript session and append each new result
B) Start a fresh analysis session each time
C) Keep the transcript but replace the previous results with the new run
X) Other (please describe after [Answer]: tag below)

[Answer]: B

### Question 3: Mandatory Metrics
Which metrics should be considered mandatory in V1 analysis results?

A) Sentiment score, customer satisfaction, and issue count
B) Sentiment score and issue count only
C) Only user-defined metrics from the submitted questions
X) Other (please describe after [Answer]: tag below)

[Answer]: C

### Question 4: Transcript Quality Handling
How should the system handle low-confidence or incomplete transcripts?

A) Proceed with a warning and let the user analyze anyway
B) Block analysis until transcription is retried or corrected
C) Automatically retry transcription once before failing
X) Other (please describe after [Answer]: tag below)

[Answer]: A

### Question 5: Speaker Labels Without Diarization
How should speaker labels be handled when diarization is unavailable?

A) Show generic speaker labels in transcript order
B) Show the raw transcript without speaker labels
C) Require diarization before the transcript can be analyzed
X) Other (please describe after [Answer]: tag below)

[Answer]: A

### Question 6: Export and Sharing Behavior
What export or sharing behavior should V1 analysis results support?

A) Copy results only
B) Text download in addition to copy
C) No export or sharing tools in V1
X) Other (please describe after [Answer]: tag below)

[Answer]: B

### Question 7: Session Persistence
Should session state survive a browser refresh during analysis?

A) Yes, keep the upload, transcript, and questions in the backend session
B) No, a refresh returns the user to the start of the flow
C) Only keep the transcript, not the in-progress questions
X) Other (please describe after [Answer]: tag below)

[Answer]: A

## Notes
- This stage should stay technology-agnostic and focus on business logic, domain rules, and user interaction behavior.
- Provider-specific implementation and infrastructure choices will be addressed in later construction stages.
- Security Baseline remains disabled in `aidlc-docs/aidlc-state.md` and is not enforced for this planning document.
- Property-Based Testing remains partial; any pure-function and serialization concerns will be revisited during code generation.
