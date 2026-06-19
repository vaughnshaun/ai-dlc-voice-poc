# Code Generation Plan - Analysis Flow Unit

## Plan Execution Checklist
- [x] Step 1: Analyze unit context and prerequisites
- [x] Step 2: Determine code locations and project structure strategy
- [x] Step 3: Define detailed code generation steps with story traceability
- [x] Step 4: Validate extension and stage constraints for planning
- [x] Step 5: Publish plan for user approval

---

## Single Source of Truth
This document is the single source of truth for Code Generation for the Analysis Flow Unit.
All implementation work in Part 2 must execute the steps below in order and mark each step complete immediately after execution.

Rollback note: the previously generated Analysis Flow application code was removed on 2026-06-19T01:33:57Z at user request. Planning remains approved; Part 2 execution steps are reset below for future regeneration.

---

## Unit Context and Dependencies

### Unit
- Analysis Flow Unit

### Stories Implemented by This Unit
- AN-01: Backend Implements Audio File Upload & Validation
- AN-02: Backend Transcribes Audio to Text
- AN-03: Backend Analyzes Transcript to Answer Custom Questions
- AN-04: Frontend Implements File Upload UI
- AN-05: Frontend Displays Transcript & Question Input Form
- AN-06: Frontend Displays Analysis Results with Metrics & Answers

### Dependencies on Other Units and Services
- Required dependency on Shared Infrastructure Unit: must consume shared error factory, error mapper, request ID middleware, and shared contracts from `packages/contracts/src/analysis/types.ts`.
- External services:
  - OpenAI Whisper API for audio transcription.
  - OpenAI LLM (GPT-4o) for transcript analysis.
  - Runtime behavior must call real providers for successful analysis flows; no local mock or heuristic fallback path is allowed in shipped code.

### Expected Interfaces and Contracts
- REST API endpoints:
  - POST /api/analysis/upload-jobs
  - GET  /api/analysis/upload-jobs/:jobId
  - POST /api/analysis/transcription-jobs
  - GET  /api/analysis/transcription-jobs/:jobId
  - POST /api/analysis/analysis-jobs
  - GET  /api/analysis/analysis-jobs/:jobId
  - GET  /api/analysis/analysis-jobs/:jobId/export
- Contract-first request/response schemas from `packages/contracts/src/analysis/types.ts` (produced by Shared Infrastructure Unit step).

### Database Entities Owned by This Unit
- No persistent database entities in V1.
- Process-bound in-memory entities only:
  - UploadSession
  - TranscriptionResult
  - TranscriptSnapshot
  - AnalysisRequest
  - AnalysisResult

### Service Boundaries and Responsibilities
- Frontend: analysis UX flows and polling UI state.
- Backend API: validation, orchestration, job state transitions, provider integration.
- Provider adapters: OpenAI Whisper and OpenAI LLM wrappers with timeout policy.

---

## Code Location Plan (Workspace Root Only)
Application code and tests at these paths:

- apps/backend/
  - src/features/analysis/entities.ts
  - src/features/analysis/session-state-manager.ts
  - src/features/analysis/validators.ts
  - src/features/analysis/job-coordinator.ts
  - src/features/analysis/upload-service.ts
  - src/features/analysis/transcription-service.ts
  - src/features/analysis/analysis-service.ts
  - src/features/analysis/export-service.ts
  - src/features/analysis/routes.ts
  - src/lib/providers/stt-provider-client.ts
  - src/lib/providers/analysis-provider-client.ts
  - src/test/upload-service.test.ts
  - src/test/transcription-service.test.ts
  - src/test/analysis-service.test.ts
  - src/test/analysis-validators.test.ts
  - src/test/pbt.analysis.test.ts
- apps/frontend/
  - src/features/analysis/AnalysisPage.tsx
  - src/features/analysis/components/AudioUploadForm.tsx
  - src/features/analysis/components/TranscriptionPanel.tsx
  - src/features/analysis/components/TranscriptViewer.tsx
  - src/features/analysis/components/QuestionInputForm.tsx
  - src/features/analysis/components/AnalysisResultPanel.tsx
  - src/lib/api/analysis-api.ts
  - src/test/AnalysisPage.test.tsx
- packages/contracts/
  - src/analysis/types.ts *(produced by Shared Infra unit — consumed here)*

Stage documentation:
- aidlc-docs/construction/analysis-flow-unit/code/

---

## Detailed Generation Steps (Part 2 Execution)

- [x] Step 1: Create analysis domain entities and session state manager for process-bound analysis lifecycle (`UploadSession`, `TranscriptionResult`, `TranscriptSnapshot`, `AnalysisRequest`, `AnalysisResult`).
  - Story coverage: AN-01, AN-02, AN-03

- [x] Step 2: Create backend provider adapter for OpenAI Whisper STT (`src/lib/providers/stt-provider-client.ts`) with 300-second timeout, error normalization, and confidence metadata extraction. Implement the real provider call path used by runtime requests; do not substitute a local mock success path.
  - Story coverage: AN-02

- [x] Step 3: Create backend provider adapter for OpenAI LLM analysis (`src/lib/providers/analysis-provider-client.ts`) with 120-second timeout, question-driven prompt construction, answer/summary/metrics parsing. Implement the real provider call path used by runtime requests; do not substitute a local mock success path.
  - Story coverage: AN-03

- [x] Step 4: Implement backend upload service (`upload-service.ts`) — validate file MIME type and size, store buffer in session, emit upload confirmation.
  - Story coverage: AN-01

- [x] Step 5: Implement backend transcription service (`transcription-service.ts`) — call STT provider adapter, annotate low-confidence results with warning, store transcript snapshot in session.
  - Story coverage: AN-02

- [x] Step 6: Implement backend analysis service (`analysis-service.ts`) — validate question set (max 5, length bounds), call LLM provider adapter with transcript and questions, store analysis result.
  - Story coverage: AN-03

- [x] Step 7: Implement backend export service (`export-service.ts`) — serialize analysis results to plain-text format for download; serve as text/plain response.
  - Story coverage: AN-06

- [x] Step 8: Implement backend validators (`validators.ts`) — file upload constraints, question count/length rules; reuse shared error factory for validation failures.
  - Story coverage: AN-01, AN-03

- [x] Step 9: Implement backend analysis job coordinator (`job-coordinator.ts`) — create and track async upload, transcription, and analysis jobs; expose status transitions for polling; support retry from session state.
  - Story coverage: AN-01, AN-02, AN-03

- [x] Step 10: Implement backend analysis API routes (`routes.ts`) — register upload, transcription, analysis, status polling, and export endpoints; wire request-ID middleware and error mapper; register Fastify route schemas for OpenAPI.
  - Story coverage: AN-01, AN-02, AN-03

- [x] Step 11: Register analysis routes in `apps/backend/src/server.ts`.
  - Story coverage: AN-01, AN-02, AN-03

- [x] Step 12: Create frontend analysis API client (`src/lib/api/analysis-api.ts`) — typed wrappers for upload, transcription, analysis, polling, and export endpoints using shared contract types.
  - Story coverage: AN-04, AN-05, AN-06

- [x] Step 13: Implement frontend `AnalysisPage.tsx` with child components — `AudioUploadForm`, `TranscriptionPanel`, `TranscriptViewer`, `QuestionInputForm`, `AnalysisResultPanel` — covering the complete upload → transcribe → analyze → results UI flow including polling, error states, and export controls.
  - Story coverage: AN-04, AN-05, AN-06

- [x] Step 14: Add `AnalysisPage` link/route to `App.tsx` so the analysis flow is reachable from the frontend.
  - Story coverage: AN-04

- [x] Step 15: Add backend unit tests for upload validation, transcription service orchestration, analysis service question handling, and error mapping. Test doubles are allowed at the provider boundary for deterministic unit coverage, but they must not change runtime provider selection behavior.
  - Story coverage: AN-01, AN-02, AN-03

- [x] Step 16: Add frontend component tests for `AnalysisPage` — upload form interaction, transcription state transitions, question form validation, results rendering, export button behavior.
  - Story coverage: AN-04, AN-05, AN-06

- [x] Step 17: Add property-based tests (`pbt.analysis.test.ts`) — round-trip serialization for analysis contract types, question-set invariants (count/length bounds), transcript snapshot consistency invariants; enforce PBT-02/03/07/08/09.
  - Story coverage: AN-02, AN-03

- [x] Step 18: Produce stage code summary documents under `aidlc-docs/construction/analysis-flow-unit/code/`.
  - Story coverage: AN-01 through AN-06

---

## Story Traceability Matrix

| Story | Planned Steps |
|---|---|
| AN-01 | 1, 4, 8, 9, 10, 11, 15 |
| AN-02 | 1, 2, 5, 9, 10, 11, 15, 17 |
| AN-03 | 1, 3, 6, 8, 9, 10, 11, 15, 17 |
| AN-04 | 12, 13, 14, 16 |
| AN-05 | 12, 13, 16 |
| AN-06 | 7, 12, 13, 16 |

---

## Extension Compliance (Planning Stage)

Property-Based Testing extension mode is Partial (enforced: PBT-02, PBT-03, PBT-07, PBT-08, PBT-09).

- PBT-02 Round-trip properties: planned in Step 17 for analysis contract serialization/deserialization.
- PBT-03 Invariant properties: planned in Step 17 for question count/length constraints and transcript snapshot consistency.
- PBT-07 Generator quality: planned in Step 17 with domain-specific generators for transcript lines, questions, and analysis payloads.
- PBT-08 Shrinking and reproducibility: planned in Step 17 with deterministic seed logging.
- PBT-09 Framework selection: fast-check already in devDependencies; reinforced in Step 17.

---

## Estimated Scope
- Total execution steps in Part 2: 18
- Code areas affected: backend analysis feature, STT/LLM provider adapters, frontend analysis UI, shared contracts, tests, stage docs
- Expected result: complete analysis workflow from file upload to results display with TDD-first coverage and enforced PBT coverage
