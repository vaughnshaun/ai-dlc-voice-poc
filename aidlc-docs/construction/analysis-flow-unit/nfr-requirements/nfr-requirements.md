# NFR Requirements - Analysis Flow Unit

## Scope
This document defines non-functional requirements for AN-01 through AN-06, based on completed NFR plan answers.

## Operating Profile
- Environment class: V1 local development and demo.
- Expected concurrent users: 1 active user.
- Availability target: Best-effort (no formal SLA).

## Performance Requirements

### NFR-PERF-01 Upload Latency
- Target response window for file upload acknowledgement: 10 to 30 seconds for typical V1 audio files.
- The UI must show upload progress feedback while the file is being transferred.

### NFR-PERF-02 Transcription Latency
- Transcription has no strict SLO in V1 and may take up to several minutes depending on audio length.
- The workflow must remain usable during longer processing times through clear polling or loading state.

### NFR-PERF-03 Analysis Latency
- Transcript analysis has no strict SLO in V1 and may take up to several minutes depending on question complexity.
- The UI must show a loading state and progress message while analysis is running.

### NFR-PERF-04 Single-User Throughput
- The system only needs to support one active analysis workflow at a time in V1.
- Concurrency control for multi-user contention is out of scope for V1.

## Availability and Reliability Requirements

### NFR-REL-01 Provider Failure Handling
- On STT or LLM call failure, the system must return an explicit user-facing error.
- Automatic retries are not required for V1 endpoint flow.
- User-driven manual retry is required.

### NFR-REL-02 Session Durability
- Upload, transcript, and question state persist in the backend session during the active analysis flow.
- State can be lost on server restart; restart durability is not required for V1.

### NFR-REL-03 Low-Confidence Transcript Recovery
- Low-confidence transcripts allow the user to proceed with a warning rather than forcing a hard stop.

## Security Requirements

### NFR-SEC-01 Endpoint Access
- Analysis endpoints are open (no auth) in V1 for internal prototype use.
- No additional access control, API key, or same-origin restriction is required for V1.

### NFR-SEC-02 Data Sensitivity
- Uploaded conversations are treated as normal demo data in V1.
- No additional privacy handling or data classification is required.

## Data and Storage Requirements

### NFR-DATA-01 Audio Retention
- Uploaded audio is retained in backend session storage until the analysis session ends.
- Audio is discarded when the session is cleared or the server process restarts.

### NFR-DATA-02 Transcript Retention
- Transcript data persists per backend session until explicitly cleared or the server restarts.
- No database persistence is required in V1.

### NFR-DATA-03 Export Scope
- Result export is limited to copy-to-clipboard and text file download in V1.
- PDF export is out of scope for V1.

## Observability and Operations Requirements

### NFR-OPS-01 Logging Baseline
- V1 requires console logging only.
- Rich operational telemetry, structured logging, and external error tracking are out of scope for V1.

### NFR-OPS-02 Error Visibility
- User-visible error states must map to backend error outcomes for upload, transcription, and analysis operations.
- Error messages should be actionable (retry or restart flow).

## Testability Requirements

### NFR-TEST-01 Coverage Baseline
- Unit tests must target at least 80 percent line coverage for analysis-flow business logic.

### NFR-TEST-02 External Dependency Isolation
- The runtime implementation must use real STT and LLM provider integrations for the primary analysis flow.
- Unit tests may use service-boundary test doubles for STT and LLM clients to keep failure scenarios deterministic.
- Standard automated tests must not replace the shipped runtime path with local mock fallback behavior.
- Real provider calls are excluded from unit tests; optional manual or explicitly gated smoke checks may exercise live providers when credentials are available.

### NFR-TEST-03 Deterministic Failure Paths
- Tests must include deterministic failure scenarios for provider errors, low-confidence transcripts, and invalid question input.

## UX and Output Requirements

### NFR-UX-01 Transcript Readability
- Basic readability is required with speaker labels or generic speaker placeholders.
- Advanced formatting, rich typography, or accessibility optimization beyond baseline are out of scope for V1.

### NFR-UX-02 Question Set Limit
- No explicit question set limit is mandated; a reasonable V1 default of up to 5 questions per analysis request will be applied.

## Constraints and Out-of-Scope Notes
- Multi-user scale, production-grade uptime, and advanced observability are deferred to V2.
- Persistent database, authenticated end-user identity, and privacy classification are deferred to V2.
