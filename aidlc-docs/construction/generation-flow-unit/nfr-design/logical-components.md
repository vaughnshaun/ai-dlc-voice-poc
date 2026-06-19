# Logical Components - NFR Design - Generation Flow Unit

## Scope
Defines logical non-functional components and their responsibilities for implementing NFR design patterns.

## Component Inventory

### LC-01 Provider Client Wrapper
Responsibilities:
- Encapsulate OpenAI LLM and TTS SDK calls.
- Apply timeout enforcement and transient retry policy.
- Normalize provider errors into application error classes.

Interfaces:
- generateScript(request)
- generateAudio(request)

Depends on:
- Timeout policy constants
- Retry policy module
- OpenAI SDK adapters

### LC-02 Retry Policy Module
Responsibilities:
- Determine retriable vs non-retriable failures.
- Execute one bounded retry with jitter for transient network faults.

Interfaces:
- executeWithRetry(operation, retryContext)

Depends on:
- Error classification utility
- Backoff helper

### LC-03 Timeout Policy Module
Responsibilities:
- Provide central timeout values and wrappers for async operations.
- Trigger timeout error mapping at boundary expiration.

Interfaces:
- withTimeout(operation, timeoutMs)
- getTimeoutFor(operationType)

Depends on:
- Operation type definitions

### LC-04 Session State Manager
Responsibilities:
- Maintain process-bound session state for prompt, preview, marker revisions, approved snapshot, and job references.
- Provide lookup/update methods for active session records.

Interfaces:
- getSession(sessionId)
- updateSession(sessionId, patch)
- setApprovedSnapshot(sessionId, snapshot)

Depends on:
- In-memory map store

### LC-05 Generation Job Coordinator
Responsibilities:
- Create and track async script/audio jobs.
- Expose status transitions for polling endpoints.
- Support explicit retry creation for failed audio jobs.

Interfaces:
- createJob(type, sessionId, payload)
- getJobStatus(jobId)
- retryAudio(jobId)

Depends on:
- Session State Manager
- Provider Client Wrapper

### LC-06 API Key Middleware
Responsibilities:
- Validate API key on generation route access.
- Block unauthorized requests prior to provider interaction.

Interfaces:
- validateApiKey(request, response, next)

Depends on:
- Environment configuration provider

### LC-07 Error Mapper
Responsibilities:
- Convert internal/provider failures into stable API error responses.
- Keep user-facing error categories actionable.
- Preserve distinction between hard validation errors and successful responses carrying fidelity notes.

Interfaces:
- toApiError(domainError)

Depends on:
- Error taxonomy definitions

### LC-08 Marker Validation Module
Responsibilities:
- Validate marker payload structure, speaker labels, tone/mood enums, and revision-aligned shift references before provider synthesis.
- Provide deterministic validation results for both preview submission and retry paths.

Interfaces:
- validateMarkers(scriptRevision, markerSet)
- assertRevisionAlignment(scriptRevisionId, markerRevisionId)

Depends on:
- Shared marker contract definitions
- Generation session state

### LC-08A Script Derivation Engine
Responsibilities:
- Automatically parse the current script revision to derive tone, mood, and speaker-level expressive changes for the primary flow.
- Recompute derived summaries and aligned marker interpretations after meaningful script edits.
- Return deterministic derivation success/failure results that other components can consume without additional provider calls.

Interfaces:
- deriveFromScript(scriptRevision)
- refreshDerivedState(draftRevision)

Depends on:
- Shared marker contract definitions
- Script parsing rules

### LC-09 Polling Status Endpoint Handler
Responsibilities:
- Serve job status and completion payload references to frontend polling.
- Return pending/running/succeeded/failed states.

Interfaces:
- getGenerationStatus(jobId)

Depends on:
- Generation Job Coordinator
- Error Mapper

### LC-10 Fidelity Note Builder
Responsibilities:
- Build stable fidelity-note structures when provider synthesis only partially honors requested expressive transitions.
- Keep warning payloads small, user-readable, and contract-compatible.

Interfaces:
- buildFidelityNotes(providerResult, requestedMarkers)

Depends on:
- Provider result normalization
- Shared marker contract definitions

### LC-10A Derivation Failure Mapper
Responsibilities:
- Convert script-derivation failures into a stable user-facing error shape that tells the user to edit the script rather than look for nonexistent manual controls.
- Keep derivation failures distinct from provider failures and transport errors.

Interfaces:
- toDerivationError(derivationResult)

Depends on:
- Error taxonomy definitions
- Script Derivation Engine

### LC-11 Inline Error Logging Utility
Responsibilities:
- Emit minimal error-level logs from routes/services.
- Include operation context, failure class, and marker-warning classification where applicable.

Interfaces:
- logError(event)

Depends on:
- Application logging sink

## Interaction Flow

1. Route receives generation request and API Key Middleware validates access.
2. Generation Job Coordinator creates async job and stores state via Session State Manager.
3. Script Derivation Engine automatically refreshes derived expressive state from the current script revision.
4. Marker Validation Module validates revision-aligned marker input before audio synthesis requests proceed.
5. Coordinator invokes Provider Client Wrapper.
6. Provider Client Wrapper applies Timeout Policy Module and Retry Policy Module.
7. On success, Fidelity Note Builder may attach best-effort warning metadata before session/job state is updated.
8. On derivation failure, Derivation Failure Mapper and Error Mapper build the user-facing error response and Inline Error Logging Utility records the event.
9. Polling Status Endpoint Handler returns status to frontend until terminal state.

## Deployment and Runtime Notes
- Components are process-local and suitable for single-node local V1 operation.
- No distributed queue, cache, or circuit breaker is introduced in this stage.
- Session data and job states are lost on process restart by design.
- Marker validation and fidelity-note construction are local deterministic components, not provider-hosted services.
- Automatic script derivation is a local deterministic component in the primary flow and must not depend on standalone tone/mood controls.

## Design Decisions Captured from Answers
- Overlapping per-session jobs are allowed (no backend concurrency gate).
- In-memory cleanup occurs on process restart only.
- CORS restrictions are not enforced in V1 local mode.
- Minimal observability is implemented via inline error logging.
- Marker alignment is enforced before provider synthesis, and fidelity degradation is reported through explicit warning payloads.
- The primary flow derives expressive behavior from script parsing rather than from user-managed tone/mood controls.
