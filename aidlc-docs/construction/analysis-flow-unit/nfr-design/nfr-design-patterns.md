# NFR Design Patterns - Analysis Flow Unit

## Scope
This document maps NFR requirements into concrete implementation patterns for the Analysis Flow Unit.

## Pattern Catalog

### NFRD-RES-01 Async Job Workflow for Transcription and Analysis
Purpose:
- Keep UX responsive during best-effort transcription and analysis latency.

Design:
- Transcription submission creates an async job; client polls a status endpoint.
- Analysis submission creates an async job; client polls a status endpoint.
- Job states: pending, running, succeeded, failed.
- Client receives a job ID per submission for polling.

Controls:
- Polling interval is fixed and low-frequency.
- On terminal state, client reads result or error payload from job record.

### NFRD-RES-02 Explicit Timeout Boundaries
Purpose:
- Prevent hung requests from STT or LLM provider calls.

Design:
- STT (Whisper) call timeout: 300 seconds to accommodate typical V1 audio lengths.
- LLM analysis call timeout: 120 seconds for question analysis.
- Timeout expiration maps to a deterministic provider-timeout error class.

Controls:
- Timeouts enforced in provider client wrapper, not route handlers.
- Timeout values are centralized configuration constants.

### NFRD-RES-03 Provider Failure Recovery
Purpose:
- Allow user recovery from transcription or analysis failures without re-uploading.

Design:
- On failure, keep current session state (upload ref, transcript snapshot, questions) in server memory.
- Return explicit error response; UI surfaces retry action.
- User re-triggers transcription or analysis from session state.

Controls:
- No automatic retry at the API layer.
- Session state persists until process restart.

### NFRD-RES-04 Low-Confidence Transcript Handling
Purpose:
- Prevent low-quality transcription from silently blocking analysis.

Design:
- Include confidence metadata in transcription result.
- When confidence falls below a configurable threshold, attach warning to transcript response.
- UI surfaces warning prominently but does not block analysis submission.

Controls:
- Warning is non-blocking; user proceeds intentionally.
- Warning text describes the confidence concern.

## Session and Storage Patterns

### NFRD-SCAL-01 Process-Bound Session Memory
Purpose:
- Support upload, transcript, and question state across browser refresh for single-user V1.

Design:
- Session data stored in in-memory session manager keyed by session ID.
- Session includes: upload reference, transcription result, transcript snapshot, latest question set, latest analysis result.
- Data lifetime tied to server process lifetime.

Controls:
- No persistent cache or database dependency.
- Cleanup occurs on process restart only.

### NFRD-SCAL-02 Audio File Session Retention
Purpose:
- Keep uploaded file available for transcription retry within the active session.

Design:
- Uploaded file buffer retained in session memory until session ends or server restarts.
- File reference accessible from transcription job creation path.

Controls:
- File is not stored to disk or object storage.
- Buffer is discarded with session on process restart.

## Performance Patterns

### NFRD-PERF-01 Upload Progress Feedback
Purpose:
- Acknowledge upload within the 10–30 second target window.

Design:
- Use multipart upload with server-side progress tracking.
- UI receives incremental progress updates during upload.
- Upload completion triggers session anchor creation.

Controls:
- Backend validates file type and size before accepting full upload.

### NFRD-PERF-02 Status and Progress Communication
Purpose:
- Preserve user trust during non-instant transcription and analysis workloads.

Design:
- UI shows distinct status phases: uploading, transcribing, ready for questions, analyzing, results ready.
- On failure, UI exposes actionable next steps (retry or start over).

## Security Patterns

### NFRD-SEC-01 Open API (V1 Local Use)
Purpose:
- Align with selected V1 prototype access model.

Design:
- Analysis endpoints have no access control in V1.
- No API key, CORS restriction, or auth required.

Risk Note:
- Suitable for local internal demo use only; access control is deferred to V2.

### NFRD-SEC-02 Data Sensitivity — Demo Posture
Purpose:
- Clarify that no additional privacy handling is applied to uploaded audio in V1.

Design:
- Uploaded conversations treated as normal demo data.
- No encryption-at-rest, classification, or retention policy enforced beyond session lifetime.

## Export Patterns

### NFRD-EXP-01 Copy and Text Download
Purpose:
- Support approved V1 result export behavior.

Design:
- Results page exposes copy-to-clipboard and plain-text file download actions.
- Text download includes question-answer pairs and summary in readable format.
- No PDF or rich-format export in V1.

## Observability Pattern

### NFRD-OBS-01 Console Error Logging Baseline
Purpose:
- Provide minimal diagnostics with lowest implementation overhead.

Design:
- Route and service boundaries emit direct console error logs.
- Logging is minimal and human-readable.

Controls:
- Sensitive values (file content, full transcripts if restricted) excluded from logs.
- Error logs include operation type and coarse failure class.

## Pattern-to-NFR Traceability

- NFR-PERF-01: NFRD-PERF-01
- NFR-PERF-02: NFRD-RES-01, NFRD-PERF-02
- NFR-PERF-03: NFRD-RES-01, NFRD-PERF-02
- NFR-REL-01: NFRD-RES-02, NFRD-RES-03
- NFR-REL-02: NFRD-SCAL-01
- NFR-REL-03: NFRD-RES-04
- NFR-SEC-01: NFRD-SEC-01
- NFR-SEC-02: NFRD-SEC-02
- NFR-DATA-01: NFRD-SCAL-02
- NFR-DATA-02: NFRD-SCAL-01
- NFR-DATA-03: NFRD-EXP-01
- NFR-OPS-01: NFRD-OBS-01
- NFR-UX-02: see question-set validation in logical components
