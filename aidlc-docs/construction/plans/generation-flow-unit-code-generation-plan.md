# Code Generation Plan - Generation Flow Unit

## Plan Execution Checklist
- [x] Step 1: Analyze unit context and prerequisites
- [x] Step 2: Determine code locations and project structure strategy
- [x] Step 3: Define detailed code generation steps with story traceability
- [x] Step 4: Validate extension and stage constraints for planning
- [x] Step 5: Publish plan for user approval
- [x] Step 6: Record user approval for the plan
- [x] Step 7: Execute Part 2 generation steps in order

---

## Single Source of Truth
This document is the single source of truth for Code Generation for the Generation Flow Unit.
All implementation work in Part 2 must execute the steps below in order and mark each step complete immediately after execution.

Continuation note: this plan supersedes the earlier `GEN-05A` code-generation plan for the current `GEN-05B` follow-up. The workspace already contains marker-aware generation code, so this plan is an incremental in-place modification plan focused on making the script the sole user-facing expressive source.

---

## Unit Context and Dependencies

### Unit
- Generation Flow Unit

### Stories Implemented by This Unit
- GEN-01: Backend Generates Conversation Script from Prompt
- GEN-02: Backend Includes Tone and Mood Analysis in Script Response
- GEN-03: Frontend Displays Script Preview with Tone and Mood
- GEN-04: Frontend Supports Inline Editing of Script
- GEN-05: Backend Generates Audio from Approved Script
- GEN-05A: Generated Audio Uses Script-Derived Tone and Mood Shift Markers Per Speaker
- GEN-05B: Tone and mood are derived automatically from script context with no standalone tone/mood controls in the primary flow
- GEN-06: Frontend Implements Audio Download and Playback

### Dependencies on Other Units and Services
- Shared contracts package for request/response schemas and revision identifiers.
- Shared infrastructure support already present for API key middleware, timeout policy, retry policy, and provider error handling.
- External services:
  - OpenAI LLM for script generation and contextual expressive derivation in the preview flow.
  - OpenAI TTS for audio generation.
- Runtime behavior must continue to use real providers in shipped generation flows; test doubles remain allowed only in unit tests.

### Expected Interfaces and Contracts
- REST API endpoints:
  - POST `/api/generation/script-jobs`
  - GET `/api/generation/script-jobs/:jobId`
  - POST `/api/generation/audio-jobs`
  - GET `/api/generation/audio-jobs/:jobId`
  - POST `/api/generation/audio-jobs/:jobId/retry`
- Shared schemas must represent:
  - preview responses with script-derived explanatory summaries and marker metadata
  - audio submissions whose authoritative payload is the approved script plus aligned derived marker state
  - job status responses with validation and fidelity-note outcomes

### Database Entities Owned by This Unit
- No persistent database entities in V1.
- Process-bound in-memory entities only:
  - PromptRequest
  - ToneMoodMarker
  - ScriptPreview
  - EditedScriptDraft
  - ApprovedGenerationInput
  - AudioGenerationResult
  - GenerationSession

### Service Boundaries and Responsibilities
- Frontend boundary: prompt entry, preview polling, script editing, derived-summary display, submit/retry UX, and audio playback/download.
- Backend generation boundary: preview normalization, revision tracking, script-authoritative validation, job coordination, and retry-safe approved snapshots.
- Provider adapter boundary: OpenAI wrappers with retry/timeout policy plus best-effort fidelity-note generation.
- Deterministic derivation boundary: local script parsing, revision invalidation, marker alignment, and derivation failure messaging for the no-controls primary flow.

---

## Code Location Plan (Workspace Root Only)
Application code and tests will be modified outside `aidlc-docs/` at these paths:

- `apps/frontend/`
  - `src/features/generation/`
  - `src/lib/api/`
  - `src/test/`
- `apps/backend/`
  - `src/features/generation/`
  - `src/lib/providers/`
  - `src/test/`
- `packages/contracts/`
  - `src/generation/`
  - `src/index.ts`

Stage documentation for generated code will be updated at:
- `aidlc-docs/construction/generation-flow-unit/code/`

---

## Detailed Generation Steps (Part 2 Execution)

- [x] Step 1: Refine shared generation contracts in `packages/contracts/src/generation/types.ts`, `packages/contracts/src/generation/revision.ts`, and `packages/contracts/src/index.ts` so the primary audio submission contract is script-authoritative and any tone/mood summaries are descriptive derived outputs rather than standalone required controls.
  - Story coverage: GEN-02, GEN-05, GEN-05B

- [x] Step 2: Update backend generation entities and session state in `apps/backend/src/features/generation/entities.ts`, `session-state-manager.ts`, and `job-coordinator.ts` so approved snapshots bind the latest script revision to its aligned derived expressive state and retry reuses that bound snapshot only.
  - Story coverage: GEN-04, GEN-05, GEN-05A, GEN-05B

- [x] Step 3: Implement or refine deterministic script-derivation logic in `apps/backend/src/features/generation/script-format.ts`, `generation-service.ts`, and related helpers so meaningful script revisions refresh derived expressive summaries and aligned marker interpretations without requiring standalone user controls.
  - Story coverage: GEN-02, GEN-04, GEN-05A, GEN-05B

- [x] Step 4: Tighten backend validation and error mapping in `apps/backend/src/features/generation/validators.ts`, `routes.ts`, and supporting modules so stale derived state, invalid speaker structure, and derivation failures return actionable script-first errors instead of requesting missing manual inputs.
  - Story coverage: GEN-04, GEN-05, GEN-05B

- [x] Step 5: Update provider-facing orchestration in `apps/backend/src/lib/providers/provider-client.ts` and `apps/backend/src/features/generation/audio-service.ts` so audio generation continues to honor aligned marker transitions while fidelity notes and failure messages stay compatible with the script-authoritative primary flow.
  - Story coverage: GEN-05, GEN-05A, GEN-05B, GEN-06

- [x] Step 6: Modify frontend API usage and UI state in `apps/frontend/src/lib/api/generation-api.ts` and `apps/frontend/src/features/generation/GenerationPage.tsx` to remove standalone tone/mood controls, stop exposing marker-editing as a required user task, show derived expressive guidance as read-only context, and keep submit behavior tied to the current script revision.
  - Story coverage: GEN-03, GEN-04, GEN-05B, GEN-06

- [x] Step 7: Add or update backend unit tests in `apps/backend/src/test/` for deterministic derivation refresh, stale-state invalidation, script-authoritative validation, approved-snapshot retry behavior, and derivation failure messaging using provider-boundary doubles only.
  - Story coverage: GEN-02, GEN-04, GEN-05, GEN-05A, GEN-05B

- [x] Step 8: Add or update frontend/component tests in `apps/frontend/src/test/` for no-controls rendering, script edit refresh behavior, script-authoritative audio submission, derivation error visibility, fidelity-note visibility, and retry continuity.
  - Story coverage: GEN-03, GEN-04, GEN-05B, GEN-06

- [x] Step 9: Extend property-based tests in `apps/backend/src/test/pbt.generation.test.ts` for script-derivation invariants, revision alignment, and stable marker ordering where the logic remains deterministic and local.
  - Story coverage: GEN-05A, GEN-05B

- [x] Step 10: Update stage documentation in `aidlc-docs/construction/generation-flow-unit/code/` (`api-contract-summary.md`, `file-manifest.md`, `code-generation-summary.md`) to capture the script-first continuation, exact modified files, regression scope, and any residual V1 fidelity limitations.
  - Story coverage: GEN-01 through GEN-06, GEN-05A, GEN-05B

---

## Story Traceability Matrix

| Story | Planned Steps |
|---|---|
| GEN-01 | 10 |
| GEN-02 | 1, 3, 7, 10 |
| GEN-03 | 6, 8, 10 |
| GEN-04 | 2, 3, 4, 6, 7, 8 |
| GEN-05 | 1, 2, 4, 5, 7, 10 |
| GEN-05A | 2, 3, 5, 7, 9, 10 |
| GEN-05B | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| GEN-06 | 5, 6, 8, 10 |

---

## Extension Compliance (Planning Stage)

Property-Based Testing extension mode is Partial (enforced: PBT-02, PBT-03, PBT-07, PBT-08, PBT-09).
Security Baseline extension is disabled for this continuation and is therefore N/A at this planning stage.

- PBT-02 Round-trip properties: N/A in planning artifacts themselves; scheduled in Step 9 where deterministic request/response or derivation payload round trips exist.
- PBT-03 Invariant properties: planned in Step 9 for revision alignment, marker ordering, and deterministic script-derivation invariants.
- PBT-07 Generator quality: planned in Step 9 with domain-shaped script and marker generators rather than generic strings only.
- PBT-08 Shrinking and reproducibility: planned in Step 9 by preserving explicit seeds and shrink-friendly generators.
- PBT-09 Framework selection: satisfied by the existing `fast-check` setup and carried forward in Step 9.

Non-enforced rules in Partial mode (advisory at this stage): PBT-01, PBT-04, PBT-05, PBT-06, PBT-10.

---

## Estimated Scope
- Total execution steps in Part 2: 10
- Code areas affected: shared contracts, backend generation services and validation, frontend generation UX, tests, and stage code summaries
- Expected result: the Generation Flow Unit primary flow becomes script-first, with no standalone tone/mood controls, automatic derivation from the latest script revision, actionable derivation failures, and regression coverage aligned with the approved NFR requirements and NFR design
