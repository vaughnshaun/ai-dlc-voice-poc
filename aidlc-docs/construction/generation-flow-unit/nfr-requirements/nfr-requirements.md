# NFR Requirements - Generation Flow Unit

## Scope
This document defines non-functional requirements for GEN-01 through GEN-06, plus the `GEN-05A` continuation for dynamic speaker-specific tone and mood shifts and the `GEN-05B` follow-up where the program automatically parses the script and exposes no standalone tone/mood controls in the primary flow.

## Operating Profile
- Environment class: V1 local development and demo.
- Expected concurrent users: 1 active user.
- Availability target: Best-effort (no formal SLA).

## Performance Requirements

### NFR-PERF-01 Script Generation Latency
- Target response window for script generation: 10 to 30 seconds for typical prompts.
- The UI must show loading state and progress feedback while generation is running.

### NFR-PERF-02 Audio Generation Latency
- Audio generation has no strict SLO in V1 and is treated as best-effort.
- The workflow must remain usable during longer processing times through clear status messaging.

### NFR-PERF-04 Marker Processing Overhead
- Speaker-specific marker handling must not introduce a second independent provider round trip solely for marker rendering when the script-generation response can produce script text and marker metadata together.
- Marker validation and preview processing should remain lightweight relative to the underlying LLM/TTS latency profile.

### NFR-PERF-05 Automatic Script Parsing Refresh Cost
- Automatic script parsing after user edits must be lightweight enough that the editing workflow remains responsive in a single-user V1 session.
- The system should prefer local deterministic parsing/derivation refresh over additional provider round trips during ordinary script edits.

### NFR-PERF-03 Single-User Throughput
- The system only needs to support one active generation workflow at a time in V1.
- Concurrency control for multi-user contention is out of scope for V1.

## Availability and Reliability Requirements

### NFR-REL-01 External Provider Failure Handling
- On LLM or TTS call failure, the system must return an explicit user-facing error.
- Automatic retries are not required for V1 endpoint flow.
- User-driven manual retry is required.

### NFR-REL-02 Audio Failure Recovery
- If audio generation fails after script approval, the approved script snapshot remains usable.
- The user can retry audio generation via a simple retry action without regenerating script.

### NFR-REL-04 Fidelity Degradation Visibility
- If the TTS provider cannot fully realize requested speaker-level tone/mood transitions, the system may still return audio success.
- In that case, the response must include non-failing fidelity notes or equivalent warning metadata so the user understands where expressive behavior was approximated.

### NFR-REL-03 Session Durability Scope
- Session state persists in backend memory for the running server process.
- State can be lost on server restart; restart durability is not required for V1.

### NFR-REL-05 Marker Revision Consistency
- Approved audio-generation inputs must use a marker set aligned to the same script revision that was explicitly approved.
- The system must reject stale or structurally invalid marker references instead of silently applying them to a different script revision.

### NFR-REL-06 Automatic Derivation Refresh Reliability
- When the script revision changes, derived expressive summaries and aligned marker state must refresh deterministically from the current script before approval.
- The system must not continue using stale derived expressive state after a meaningful script revision.

## Security Requirements

### NFR-SEC-01 Endpoint Access Boundary
- Generation endpoints require a simple server-side API key check.
- API key validation occurs before provider requests are issued.

### NFR-SEC-02 CORS and Local Use
- During V1 local operation, CORS policy should restrict usage to known local frontend origins.
- Public anonymous API exposure is not required.

### NFR-SEC-03 Prompt Safety Handling
- Provider-managed safety controls are accepted as the V1 moderation baseline.
- Additional custom moderation layers are out of scope for V1.

### NFR-SEC-04 Marker Payload Validation Boundary
- Marker payloads must be validated at the backend boundary for allowed speakers, allowed tone/mood enums, and valid shift references before provider synthesis is attempted.
- Invalid marker payloads must fail as validation errors and must not reach downstream provider adapters.

### NFR-SEC-05 No Manual Expressive Input Surface
- Because the primary flow exposes no standalone tone/mood controls, the backend must treat script content and internally derived expressive state as the only accepted expressive source for ordinary audio-generation requests.
- Any legacy or internal expressive fields must not be allowed to override the approved script revision in the user-facing flow.

## Data and Storage Requirements

### NFR-DATA-01 Audio Retention Policy
- Generated audio should be streamed or served directly for download.
- Server-side retention after delivery is not required in V1.

### NFR-DATA-02 Persistence Scope
- No database persistence is required for this unit in V1.
- Session-level state remains ephemeral and process-bound.

### NFR-DATA-03 Marker Metadata Scope
- Marker data is request/response metadata associated with preview, draft, and approved generation state.
- Marker metadata does not require a standalone persistent store in V1, but it must survive within the active backend session long enough to support approval and retry flows.

## Observability and Operations Requirements

### NFR-OPS-01 Logging Baseline
- V1 requires minimal error logging only.
- Rich operational telemetry, tracing, and dashboarding are out of scope.

### NFR-OPS-02 Error Visibility
- User-visible error states must map to backend error outcomes for script and audio operations.
- Error messages should be actionable (retry, edit, or restart flow).

### NFR-OPS-03 Marker Warning Visibility
- When marker alignment fails or provider expressiveness is degraded, the system must surface a clear user-visible warning or error state tied to the affected generation step.
- Operational logging may remain minimal, but warning/error classification must remain stable enough for debugging during local development.

### NFR-OPS-04 Derivation Failure Clarity
- If automatic script parsing cannot derive required expressive behavior, the user-visible error must identify that the script could not be interpreted well enough for audio generation.
- The failure message should guide the user toward editing the script rather than looking for missing controls that do not exist in the primary flow.

## Usability Requirements

### NFR-UX-01 No-Control Expressive UX
- The primary generation flow must not expose standalone tone or mood controls.
- Expressive guidance must appear as derived output from the script, not as additional required form input.

### NFR-UX-02 Script-First Mental Model
- The UI and API behavior must consistently reinforce that editing the script is the way to change generated audio tone and mood behavior.
- Generated or refreshed expressive summaries must remain subordinate to the current script revision.

## Testability Requirements

### NFR-TEST-01 Coverage Baseline
- Unit tests must target at least 80 percent line coverage for generation-flow business logic.

### NFR-TEST-02 External Dependency Isolation
- The runtime implementation must use real LLM and TTS provider integrations for the primary generation flow.
- Unit tests may use service-boundary test doubles for LLM and TTS clients to keep failure scenarios deterministic.
- Standard automated tests must not replace the shipped runtime path with local mock fallback behavior.
- Real provider calls are excluded from unit tests; optional manual or explicitly gated smoke checks may exercise live providers when credentials are available.

### NFR-TEST-03 Deterministic Failure Paths
- Tests must include deterministic failure scenarios for provider timeout/error and retry handling.

### NFR-TEST-04 Marker Transition Coverage
- Automated tests must cover marker-aware generation behavior, including:
  - baseline marker coverage for each active speaker
  - multiple transitions for a single speaker
  - independent overlapping speaker states
  - stale or invalid marker reference rejection
  - fidelity-note behavior when expressiveness is partially degraded

### NFR-TEST-06 Automatic Derivation Coverage
- Automated tests must cover script-driven automatic derivation behavior, including:
  - edits that change expressive meaning and force derived-state refresh
  - explicit in-script tone change cues affecting audio-generation inputs
  - successful submit without any standalone tone/mood controls
  - derivation failure messaging for scripts that cannot be interpreted well enough
  - protection against stale derived state overriding the latest approved script revision

### NFR-TEST-05 Property-Based Marker Invariants
- The partially enabled Property-Based Testing rules apply to marker-aware generation logic wherever pure validation or transformation logic exists.
- Marker-related invariant tests should focus on valid speaker labeling, revision alignment, and stable transition ordering where those concerns are implemented as deterministic logic.

## Constraints and Out-of-Scope Notes
- Multi-user scale, production-grade uptime, and advanced observability are deferred to V2.
- Long-term audio retention and authenticated end-user identity are deferred to later phases.
- Provider-native emotional prosody capabilities may be limited in V1; the system is required to preserve intent and disclose degraded fidelity, not guarantee perfect human-like delivery.
- The no-controls expressive model applies to the primary user-facing generation flow; future V2 admin/debug tooling may choose to expose deeper diagnostics without changing this V1 behavior.
