# NFR Design Patterns - Generation Flow Unit

## Scope
This document maps NFR requirements into concrete implementation patterns for the Generation Flow Unit, including the `GEN-05B` follow-up where the program automatically parses the script and the primary flow exposes no standalone tone/mood controls.

## Pattern Catalog

### NFRD-RES-01 Transient Retry Wrapper
Purpose:
- Improve resilience against short-lived provider network faults without exposing hidden multi-attempt behavior as full auto-retry.

Design:
- Wrap outbound LLM/TTS calls with a bounded transient retry policy.
- Retry count: one additional attempt for network/transient failures only.
- Non-retriable classes: validation errors, authentication failures, provider 4xx policy failures.

Controls:
- Retry delay uses short jittered backoff.
- Each retry attempt is logged as an internal event.

### NFRD-RES-02 Explicit Timeout Boundaries
Purpose:
- Prevent hung requests and preserve responsive failure behavior.

Design:
- LLM call timeout: 60 seconds.
- TTS call timeout: 120 seconds.
- Timeout expiration maps to a deterministic provider-timeout error class.

Controls:
- Timeouts enforced in provider client wrapper, not route handlers.
- Timeout values are centralized configuration constants.

### NFRD-RES-03 Approved Snapshot Recovery
Purpose:
- Preserve approved script context when audio generation fails.

Design:
- Keep full approved snapshot in server memory for explicit retry.
- Snapshot contains script text, tone, mood, revision metadata, and approval timestamp.
- Retry action reads only approved snapshot state.

Controls:
- No auto-resume after browser refresh.
- No partial snapshot degradation.

## Scalability and Session Patterns

### NFRD-SCAL-01 Process-Bound Session Memory
Purpose:
- Keep architecture simple for single-user V1 while supporting in-session state.

Design:
- Session data stored in in-memory session manager.
- Data lifetime tied to server process lifetime.
- Cleanup occurs on process restart only.

Controls:
- No persistent cache or database dependency.
- Session serialization is out of scope.

### NFRD-SCAL-02 No Session Concurrency Guard
Purpose:
- Match selected V1 simplicity where overlapping job prevention is not required.

Design:
- Backend accepts overlapping generation requests in the same session.
- Latest completed result drives current UI state.

Risk Note:
- This can produce race conditions and result confusion if rapid repeated submissions occur.

Mitigation:
- Frontend should keep submit buttons disabled while a request is active where practical.

## Performance Patterns

### NFRD-PERF-01 Asynchronous Job Workflow for Generation
Purpose:
- Keep UX responsive under 10 to 30 second script generation and best-effort audio latency.

Design:
- Script generation uses async submission plus polling endpoint.
- Audio generation uses async submission plus polling endpoint with explicit user retry path.
- Client receives operation ID per request.

Controls:
- Polling interval is fixed and low-frequency to limit noise in V1.
- Job states include pending, running, succeeded, failed.

### NFRD-PERF-02 Progress and Status Communication
Purpose:
- Preserve user trust during non-instant workloads.

Design:
- UI shows explicit status phases for generation and audio operations.
- On timeout/failure, UI exposes actionable next steps.

### NFRD-PERF-03 Shared Marker Contract Reuse
Purpose:
- Keep marker-aware preview and audio flows efficient by avoiding redundant translation layers and extra provider calls.

Design:
- Script-generation output, frontend edit state, and audio-generation input share one marker contract shape.
- Marker metadata is produced as part of the script-generation response rather than through a separate enrichment request.

Controls:
- Marker validation runs locally in application code before audio submission.
- Contract changes must remain backward-compatible for existing generation-flow consumers where possible.

### NFRD-PERF-04 Local Script-Derivation Refresh
Purpose:
- Keep script-editing responsive while the system automatically refreshes expressive guidance from the latest draft.

Design:
- Meaningful script edits trigger deterministic local parsing/derivation refresh inside application logic.
- Ordinary edit refresh must not require a new provider call solely to recompute tone/mood guidance.
- Derived summaries and marker interpretations are recalculated from the current script revision before approval.

Controls:
- Refresh logic runs on the current draft revision only.
- If derivation cannot complete successfully, the system surfaces a derivation error state instead of reusing stale guidance.

## Security Patterns

### NFRD-SEC-01 Global API Key Middleware
Purpose:
- Enforce minimum endpoint access boundary for generation APIs.

Design:
- Global middleware checks configured API key on generation routes.
- Missing/invalid key returns unauthorized response before provider call.

Controls:
- Middleware runs before request body is processed for provider execution.
- Key value resolved from server environment configuration.

### NFRD-SEC-02 Local CORS Open Policy (V1 Choice)
Purpose:
- Align with selected local-development flexibility.

Design:
- CORS restrictions are not enforced in V1.
- Backend allows local frontend calls without origin filtering.

Risk Note:
- This deviates from earlier restrictive-origin assumption and is suitable only for local/dev usage.

Mitigation:
- Document requirement to tighten CORS in later environments.

### NFRD-SEC-03 Provider Safety Delegation
Purpose:
- Keep moderation scope minimal in V1.

Design:
- Rely on provider safety controls for prompt safety enforcement.
- No custom moderation pipeline is introduced.

### NFRD-SEC-04 Marker Boundary Validation
Purpose:
- Prevent malformed or stale marker payloads from reaching provider synthesis.

Design:
- Validate marker payloads at the backend boundary for allowed speakers, allowed tone/mood enums, and shift-reference alignment against the submitted script revision.
- Reject invalid marker payloads as deterministic validation failures before orchestration reaches provider adapters.

Controls:
- Validation is deterministic and runs without live-provider dependence.
- Stale marker references are treated as request errors, not best-effort warnings.

### NFRD-SEC-05 Script-Authoritative Submission Boundary
Purpose:
- Enforce that the approved script revision remains the only authoritative expressive source in the primary flow.

Design:
- Audio-generation submission accepts the approved script revision plus internally aligned derived expressive state.
- Legacy or internal expressive fields cannot override the script meaning when serving the primary user-facing flow.
- Validation rejects payloads whose derived expressive metadata does not match the approved script revision.

Controls:
- Submission-boundary checks run before provider synthesis.
- The no-controls primary flow is preserved across frontend and backend boundaries.

## Reliability and Compatibility Patterns

### NFRD-REL-04 Fidelity Warning Propagation
Purpose:
- Preserve successful best-effort audio generation while disclosing degraded expressive accuracy.

Design:
- Audio-generation results may include structured fidelity notes when the provider can only approximate requested speaker-level transitions.
- The generation flow treats fidelity notes as warnings attached to a successful result, not as hard failures, unless synthesis itself fails.

Controls:
- Warning structure remains stable across backend and frontend contracts.
- Fidelity-note generation is explicit and reviewable in tests.

### NFRD-REL-05 Revision-Aligned Approval Snapshot
Purpose:
- Ensure approved marker sets always correspond to the approved script revision used for audio generation.

Design:
- Approval snapshots bind script text, marker set, and revision identifier together as one immutable generation input.
- Retry actions reuse the same bound snapshot unless the user creates a new approved revision.

Controls:
- Audio retry cannot substitute a different marker set without a new explicit approval.
- Session state manager retains the approved revision bundle for retry scope only.

### NFRD-REL-06 Stale-Derived-State Invalidation
Purpose:
- Prevent old derived expressive summaries or markers from surviving after meaningful script changes.

Design:
- Any meaningful draft revision invalidates prior derived expressive state until automatic refresh completes for the new revision.
- Approval is blocked only when the latest revision lacks a valid refreshed derivation result.
- Retry paths reuse the approved revision bundle only; draft-time derived state never leaks across revisions.

Controls:
- Revision identifiers bind draft script text, derived summaries, and aligned marker state together.
- The system prefers recomputation over implicit carry-forward of stale expressive metadata.

## Observability Pattern

### NFRD-OBS-01 Inline Error Logging Baseline
Purpose:
- Provide minimal diagnostics with low implementation overhead.

Design:
- Route and service boundaries emit direct error-level logs.
- Logging remains minimal and human-readable.

Controls:
- Sensitive values (keys, full prompts if restricted) are excluded from logs.
- Error logs include operation type and coarse failure class.

### NFRD-OBS-02 Marker Warning Classification
Purpose:
- Keep marker-alignment errors and fidelity warnings distinguishable during local troubleshooting.

Design:
- Marker validation failures are logged as error-class events.
- Fidelity-note situations may be logged as warning-like diagnostic events while still returning success to the caller.

Controls:
- Logging remains minimal and human-readable.
- Marker payload contents should be summarized safely rather than dumped verbatim if they risk noisy logs.

### NFRD-OBS-03 Derivation Failure Messaging Pattern
Purpose:
- Ensure users understand that script edits, not missing controls, are the recovery path when expressive derivation fails.

Design:
- Derivation failures map to a distinct user-facing error class that explains the script could not be interpreted well enough for audio generation.
- Error copy points users back to editing the script and resubmitting.

Controls:
- The failure class remains distinct from transport/provider failures.
- Messages avoid implying missing user-provided tone/mood inputs.

## Pattern-to-NFR Traceability

- NFR-PERF-01: NFRD-PERF-01, NFRD-PERF-02
- NFR-PERF-02: NFRD-PERF-01, NFRD-PERF-02
- NFR-PERF-04: NFRD-PERF-03
- NFR-PERF-05: NFRD-PERF-04
- NFR-REL-01: NFRD-RES-01, NFRD-RES-02
- NFR-REL-02: NFRD-RES-03
- NFR-REL-03: NFRD-SCAL-01
- NFR-REL-04: NFRD-REL-04
- NFR-REL-05: NFRD-REL-05
- NFR-REL-06: NFRD-REL-06
- NFR-SEC-01: NFRD-SEC-01
- NFR-SEC-02: NFRD-SEC-02
- NFR-SEC-03: NFRD-SEC-03
- NFR-SEC-04: NFRD-SEC-04
- NFR-SEC-05: NFRD-SEC-05
- NFR-OPS-01: NFRD-OBS-01
- NFR-OPS-03: NFRD-OBS-02
- NFR-OPS-04: NFRD-OBS-03
- NFR-UX-01: NFRD-SEC-05, NFRD-OBS-03
- NFR-UX-02: NFRD-PERF-04, NFRD-REL-06, NFRD-SEC-05
- NFR-TEST-06: NFRD-PERF-04, NFRD-REL-06, NFRD-OBS-03
