# Code Generation Plan - Shared Infrastructure Unit

## Plan Execution Checklist
- [x] Step 1: Analyze unit context and prerequisites
- [x] Step 2: Determine code locations and project structure strategy
- [x] Step 3: Define detailed code generation steps with story traceability
- [x] Step 4: Validate extension and stage constraints for planning
- [x] Step 5: Publish plan for user approval

---

## Single Source of Truth
This document is the single source of truth for Code Generation for the Shared Infrastructure Unit.
All implementation work in Part 2 must execute the steps below in order and mark each step complete immediately after execution.

Rollback note: the previously generated Shared Infrastructure application code was removed on 2026-06-19T01:33:57Z at user request. Planning remains approved; Part 2 execution steps are reset below for future regeneration.

---

## Unit Context and Dependencies

### Unit
- Shared Infrastructure Unit

### Stories Implemented by This Unit
- INFRA-01: Implement Shared Error Handling & Retry Mechanism
- INFRA-02: Backend API Documentation & Local Setup Guide
- INFRA-03: Implement Comprehensive Test Coverage & TDD Setup

### Dependencies on Other Units and Services
- No runtime dependencies on feature units; feature units depend on this unit.
- Must not import from `apps/backend` or `apps/frontend` to avoid circular dependencies.

### Expected Interfaces and Contracts
- Shared error factory and error code taxonomy exported from `apps/backend/src/lib/`
- Shared logger utility exported from `apps/backend/src/lib/http/logger.ts`
- Shared `requestId` middleware exported from `apps/backend/src/lib/http/`
- Analysis and shared contract types added to `packages/contracts/src/`
- OpenAPI spec generated and committed to `apps/backend/docs/openapi.json`

### Database Entities Owned by This Unit
- None. Shared infrastructure has no runtime state.

### Service Boundaries and Responsibilities
- Shared utilities: error factory, error code taxonomy, retryability classifier, request ID, logger.
- Documentation: OpenAPI spec, README, `.env.example`, troubleshooting guide.
- Test foundation: Vitest coverage configuration, PBT suite for shared utilities.

---

## Code Location Plan (Workspace Root Only)
Application code and tests will be generated at these paths:

- apps/backend/
  - src/lib/policies/errors.ts *(extend existing)*
  - src/lib/http/error-mapper.ts *(extend existing)*
  - src/lib/http/logger.ts *(extend existing)*
  - src/lib/http/request-id.ts *(new)*
  - src/test/shared-error-factory.test.ts *(new)*
  - src/test/pbt.shared.test.ts *(new)*
  - docs/openapi.json *(new — generated)*
- apps/frontend/
  - src/lib/api/error-handler.ts *(new — shared frontend error utilities)*
- packages/contracts/
  - src/analysis/types.ts *(new)*
  - src/shared/types.ts *(new — ApiErrorBody, JobStatus)*
  - src/index.ts *(extend to export new modules)*
- Root
  - README.md *(extend existing with analysis + infra setup notes)*
  - .env.example *(extend with analysis provider keys)*
  - docs/troubleshooting.md *(new)*

Stage documentation:
- aidlc-docs/construction/shared-infrastructure-unit/code/

---

## Detailed Generation Steps (Part 2 Execution)

- [x] Step 1: Extend `apps/backend/src/lib/policies/errors.ts` to add missing error codes needed by analysis flow (`FILE_TOO_LARGE`, `UNSUPPORTED_FORMAT`, `TRANSCRIPTION_ERROR`, `ANALYSIS_ERROR`) and export a `createApiError` factory that produces the full standard shape (status, code, message, requestId, retryable).
  - Story coverage: INFRA-01

- [x] Step 2: Extend `apps/backend/src/lib/http/error-mapper.ts` to use the new `createApiError` factory and include `requestId` in all mapped responses, covering the new analysis error codes.
  - Story coverage: INFRA-01

- [x] Step 3: Create `apps/backend/src/lib/http/request-id.ts` — Fastify hook that generates a UUID `requestId` per incoming request and attaches it to the request context for downstream use.
  - Story coverage: INFRA-01

- [x] Step 4: Extend `apps/backend/src/lib/http/logger.ts` to accept and log `requestId` in error events; keep output as console error only.
  - Story coverage: INFRA-01, INFRA-03

- [x] Step 5: Create `apps/frontend/src/lib/api/error-handler.ts` — frontend utility that reads the standardized error shape and returns a user-friendly message and a `retryable` flag; used by both analysis and generation UIs.
  - Story coverage: INFRA-01

- [x] Step 6: Add analysis contract types to `packages/contracts/src/analysis/types.ts` covering `UploadJobCreateRequest`, `UploadJobResult`, `UploadJobStatusResponse`, `TranscriptionJobCreateRequest`, `TranscriptionJobResult`, `TranscriptionJobStatusResponse`, `AnalysisJobCreateRequest`, `AnalysisJobResult`, `AnalysisJobStatusResponse`, `TranscriptLine`, `AnalysisMetrics`.
  - Story coverage: INFRA-01, INFRA-03

- [x] Step 7: Move shared types (`ApiErrorBody`, `JobStatus`, `RequestIdContext`) to `packages/contracts/src/shared/types.ts` and re-export from `packages/contracts/src/index.ts`; update generation types to import from shared where appropriate.
  - Story coverage: INFRA-03

- [x] Step 8: Install `@fastify/swagger` and `@fastify/swagger-ui` in `apps/backend` and wire up OpenAPI generation from route schemas; generate and commit `apps/backend/docs/openapi.json`.
  - Story coverage: INFRA-02

- [x] Step 9: Extend root `README.md` with a complete analysis flow setup section: provider key setup for OpenAI Whisper, how to run and test the analysis flow, environment variable reference.
  - Story coverage: INFRA-02

- [x] Step 10: Extend `.env.example` with analysis provider variable names (`OPENAI_API_KEY` already present; add `STT_PROVIDER`, `ANALYSIS_MODEL`, and any new vars needed by analysis routes).
  - Story coverage: INFRA-02

- [x] Step 11: Create `docs/troubleshooting.md` covering: API key errors, port conflicts, provider timeouts (Whisper 300s, LLM 120s), low-confidence transcript warnings, file size limit errors, test runner setup.
  - Story coverage: INFRA-02

- [x] Step 12: Configure Vitest coverage thresholds in `apps/backend/vitest.config.ts` (or shared config) to enforce 80%+ line coverage for `src/lib/` utilities; fail the test run when thresholds are not met.
  - Story coverage: INFRA-03

- [x] Step 13: Add backend unit tests for the new shared utilities in `apps/backend/src/test/shared-error-factory.test.ts`: error factory shape invariant, retryability classification, requestId propagation, status code mapping.
  - Story coverage: INFRA-01, INFRA-03

- [x] Step 14: Add property-based tests in `apps/backend/src/test/pbt.shared.test.ts` (fast-check): round-trip serialization of `ApiErrorBody`, error factory invariants for arbitrary code/message inputs, retryability flag consistency.
  - Story coverage: INFRA-01, INFRA-03

- [x] Step 15: Produce stage code summary documents under `aidlc-docs/construction/shared-infrastructure-unit/code/`.
  - Story coverage: INFRA-01, INFRA-02, INFRA-03

---

## Story Traceability Matrix

| Story | Planned Steps |
|---|---|
| INFRA-01 | 1, 2, 3, 4, 5, 6, 7, 13, 14 |
| INFRA-02 | 8, 9, 10, 11 |
| INFRA-03 | 4, 6, 7, 12, 13, 14, 15 |

---

## Extension Compliance (Planning Stage)

Property-Based Testing extension mode is Partial (enforced: PBT-02, PBT-03, PBT-07, PBT-08, PBT-09).

- PBT-02 Round-trip properties: planned in Step 14 for `ApiErrorBody` serialization.
- PBT-03 Invariant properties: planned in Step 14 for error factory shape and retryability flag invariants.
- PBT-07 Generator quality: planned in Step 14 with domain-specific generators for error codes and messages.
- PBT-08 Shrinking and reproducibility: planned in Step 14 with deterministic seed logging.
- PBT-09 Framework selection: fast-check already in devDependencies; reinforced in Step 14.

---

## Estimated Scope
- Total execution steps in Part 2: 15
- Code areas affected: backend lib utilities, frontend error handler, shared contracts, tests, docs
- Expected result: shared error factory, analysis contracts, OpenAPI spec, docs bundle, coverage gate, PBT coverage
