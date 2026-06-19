# Unit of Work Definitions

## Decomposition Summary
Voice Metrics V1 is decomposed into three logical units of work with two deployable applications:
- Frontend deployable: contains the user-facing implementation for both feature units.
- Backend deployable: contains the API, orchestration, domain services, and provider adapters for both feature units plus shared infrastructure.

The approved decomposition strategy is feature-based, so units are organized around business flows rather than technical layers. Shared cross-cutting concerns are isolated into a dedicated infrastructure unit consumed by the feature units.

## Unit 1: Generation Flow Unit
### Purpose
Deliver the complete script preview, inline editing, audio generation, and playback/download workflow for synthetic conversation creation.

### Responsibilities
- Implement generation-specific frontend screens and components.
- Implement generation API endpoints and request/response contracts.
- Implement script generation orchestration and domain logic.
- Implement TTS-backed audio generation and metadata handling.
- Integrate generation-specific usage of shared contracts, validation, errors, cost estimates, and telemetry.

### Primary Components
- Generation UI
- Generation Controller
- Generation Orchestrator
- Script Service
- Audio Service
- LLM Adapter usage for script generation
- TTS Adapter usage for audio synthesis

### Included Stories
- GEN-01 Backend Generates Conversation Script from Prompt
- GEN-02 Backend Includes Tone & Mood Analysis in Script Response
- GEN-03 Frontend Displays Script Preview with Tone & Mood
- GEN-04 Frontend Supports Inline Editing of Script, Tone, and Mood
- GEN-05 Backend Generates Audio from Edited Script & Tone/Mood
- GEN-05A Generated Audio Uses Script-Derived Tone and Mood Shift Markers Per Speaker
- GEN-06 Frontend Implements Audio Download & Playback

### Ownership Boundary
- Primary team: Conversation Generation team
- Lead concern: delivering an end-to-end generation workflow across frontend and backend slices

## Unit 2: Analysis Flow Unit
### Purpose
Deliver the complete upload, transcription, question entry, and metric/answer display workflow for conversation analysis.

### Responsibilities
- Implement analysis-specific frontend screens and components.
- Implement analysis API endpoints and status polling contracts.
- Implement upload validation, transcription orchestration, and transcript analysis behavior.
- Integrate STT and LLM providers for analysis workflow execution.
- Integrate analysis-specific usage of shared contracts, validation, errors, cost estimates, and telemetry.

### Primary Components
- Analysis UI
- Analysis Controller
- Analysis Orchestrator
- Upload Service
- Transcription Service
- Analysis Service
- STT Adapter usage for transcription
- LLM Adapter usage for transcript analysis

### Included Stories
- AN-01 Backend Implements Audio File Upload & Validation
- AN-02 Backend Transcribes Audio to Text
- AN-03 Backend Analyzes Transcript to Answer Custom Questions
- AN-04 Frontend Implements File Upload UI
- AN-05 Frontend Displays Transcript & Question Input Form
- AN-06 Frontend Displays Analysis Results with Metrics & Answers

### Ownership Boundary
- Primary team: Conversation Analysis team
- Lead concern: delivering an end-to-end analysis workflow across frontend and backend slices

## Unit 3: Shared Infrastructure Unit
### Purpose
Provide reusable contracts and cross-cutting backend/client capabilities that both feature units depend on.

### Responsibilities
- Maintain shared request/response types and schema definitions.
- Implement shared validation, error mapping, and response-shaping utilities.
- Provide provider configuration, cost estimation, logging, and observability hooks.
- Hold testing foundations and integration scaffolding reused across feature units.
- Support local developer setup and API documentation artifacts.

### Primary Components
- Shared Contract Validator
- Error Mapper
- Cost Estimator
- Provider Config
- Observability Hooks
- Shared logging utilities
- Shared schema/type packages

### Included Stories
- INFRA-01 Implement Shared Error Handling & Retry Mechanism
- INFRA-02 Backend API Documentation & Local Setup Guide
- INFRA-03 Implement Comprehensive Test Coverage & TDD Setup

### Ownership Boundary
- Primary team: Platform/Foundation team
- Lead concern: maintaining shared quality and integration consistency without embedding cross-cutting code inside feature units

## Code Organization Strategy
Approved organization model: monorepo with separate directories per unit, while preserving the two-deployable packaging decision.

### Recommended Top-Level Structure
```text
frontend/
  src/
    features/
      generation/
      analysis/
    shared/
    app/
backend/
  src/
    api/
    units/
      generation/
      analysis/
    shared/
    jobs/
shared/
  contracts/
  validation/
  errors/
  cost/
  config/
  observability/
tests/
  integration/
  e2e/
```

### Packaging Interpretation
- `frontend/` is a single deployable application containing UI work from both feature units.
- `backend/` is a single deployable application containing both feature units plus internal shared infrastructure usage.
- `shared/` is a workspace library area, not a standalone deployable in V1.

## Boundary Rules
- Feature units own end-to-end delivery for their user flow, even when work spans frontend and backend code.
- Shared infrastructure cannot absorb feature-specific orchestration or UI logic.
- Provider adapters stay within the feature unit that uses them, per approved ownership decision.
- Cross-unit sharing should happen through explicit shared libraries and typed contracts, not ad hoc duplication.
