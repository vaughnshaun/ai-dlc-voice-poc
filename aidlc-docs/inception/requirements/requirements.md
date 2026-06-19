# Requirements Document - Voice Metrics V1

## Intent Analysis Summary
- **User request**: Build a V1 application that can generate random sample voice conversations and analyze uploaded voice conversations to return requested metrics and answers.
- **Request type**: New Project
- **Initial scope estimate**: Multiple components (frontend + backend + AI integrations)
- **Initial complexity estimate**: Moderate
- **Requirements depth**: Standard (clarifications completed with one follow-up)
- **Latest follow-up refinement**: Generated-audio tone and mood behavior should be derived dynamically from script context, without relying on confusing standalone tone/mood controls or validation gates.

## Product Goal
Create a developer-friendly proof of concept where users can:
1. Generate AI-based conversation scripts and audio files.
2. Upload conversation audio for AI-assisted analysis.
3. Ask custom questions and receive both numeric and textual results.

## V1 Functional Requirements

### FR-1: Frontend for Analysis Upload
- Provide a simple frontend UI where users can upload voice conversation audio.
- Allow users to submit custom analysis prompts/questions and/or metric requests.
- Send the request to backend APIs and display returned results.

### FR-2: Frontend for Conversation Generation
- Provide a simple frontend UI where users submit a prompt describing conversation type.
- Backend generates a draft preview including:
  - Tone of voice
  - Mood
  - Full conversation script
- Generated tone and mood must not be static for the full conversation; the draft preview must include speaker-specific markers showing where tone and mood shift based on script context.
- Frontend supports inline editing of the full script prior to audio generation, and any displayed tone/mood guidance must stay derived from the current script context rather than from separate required tone/mood controls.
- If the script introduces or implies a tone or mood change for a speaker, the preview must update the derived expressive guidance dynamically so users can understand how the current script will influence audio output.

### FR-3: Audio Generation Flow
- After user confirmation/editing, backend generates downloadable audio using a real external TTS provider in V1.
- Audio generation must apply script-derived tone and mood shift markers so each speaker can change delivery across the conversation instead of using one static tone/mood for the entire output.
- Audio generation must treat the approved script as the source of truth for expressive changes at submission time, including explicit or implied tone/mood shifts mentioned in the script.
- Validation for the generation flow should focus on whether the current script can be interpreted into speaker-level expressive changes, with clear errors only when derivation genuinely fails or the script is malformed.
- If provider fails/unavailable, return a clear error and support retry.

### FR-4: Audio Analysis Flow
- Backend accepts uploaded audio and transcribes it.
- Backend uses LLM-backed analysis to answer user-supplied questions.
- Backend returns both:
  - Numeric metrics (when requested)
  - Written/freeform answers

### FR-5: File Size Handling
- Default supported upload target is 10 MB.
- V1 should allow uploads up to 50 MB assuming no special infrastructure beyond practical implementation changes.

### FR-6: Persistence for V1
- V1 does not require a database.
- Store transient processing data in memory and/or temporary files only.

### FR-7: API + Frontend Architecture
- Implement API backend and separate frontend with local developer deployment for both.
- Provide clear integration between frontend and backend endpoints.

### FR-8: Developer Documentation
- Provide quickstart documentation with step-by-step setup:
  - AI provider access setup
  - Cost awareness notes
  - Free-tier versus paid-tier guidance for selected providers
  - Demo versus production cost modeling guidance
  - Local run instructions
  - Test execution instructions
  - Project code overview

## V1 Non-Functional Requirements

### NFR-1: Test Strategy (TDD)
- Development must follow TDD.
- Priority test coverage is strong unit testing for generation/analysis services, plus a small number of integration tests.

### NFR-2: UX Priority
- V1 UX should use real AI behavior and avoid mocked behavior for primary user flows.
- UI should remain simple and fast enough for POC use.

### NFR-3: Error Handling
- External provider dependency failures must produce clear user-facing error messages and allow retry.

### NFR-4: Maintainability
- Architecture should keep extension points for future V2 features:
  - Larger files
  - Different voices
  - Saved metrics/database
  - Authentication

## Extension Decisions
- **Security Baseline**: Disabled for this POC V1.
- **Property-Based Testing**: Partial enforcement enabled for V1.
  - Enforced rules: PBT-02, PBT-03, PBT-07, PBT-08, PBT-09
  - Advisory rules: all other PBT rules

## Scope Boundaries

### In Scope (V1)
- Separate frontend and backend
- Real AI/TTS integration for generation
- Real transcription + LLM analysis for uploaded audio
- Inline script/tone/mood preview editing
- No DB persistence
- TDD-driven implementation with strong unit tests

### Out of Scope (V2+)
- Large-file-focused architecture beyond practical 50 MB support
- Multiple selectable voices beyond initial implementation
- Metrics persistence to database
- Authentication/authorization

## Acceptance Summary
V1 is acceptable when a developer can run frontend and backend locally, generate and edit AI conversation previews, generate downloadable audio via real provider integration, upload audio for AI analysis, and receive both metrics and textual answers with reliable error handling and test coverage aligned to TDD priorities.
